"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Heading,
  SimpleGrid,
  Text,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Input,
  VStack,
  Flex,
  IconButton,
  useToast,
} from "@chakra-ui/react";
import { FiTrash2, FiEdit } from "react-icons/fi";
import api from "@/lib/api";
import Link from "next/link";
import { title } from "node:process";

interface TodoList {
  id: number;
  title: string;
}

export default function DashboardPage() {
  const [lists, setLists] = useState<TodoList[]>([]);
  const [newListName, setNewListName] = useState("");
  const [renameListId, setRenameListId] = useState<number | null>(null);
  const [renameListName, setRenameListName] = useState("");
  const [deleteListId, setDeleteListId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isRenameOpen,
    onOpen: onRenameOpen,
    onClose: onRenameClose,
  } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();
  const toast = useToast();

  // Fetch lists from backend
  const fetchLists = async () => {
    try {
      const token = localStorage.getItem("token"); // or from your auth context
      const res = await api.get("/todolists", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setLists(res.data);
    } catch (err) {
      console.error(err);
      toast({ title: "Error loading lists", status: "error" });
    }
  };


  useEffect(() => {
    fetchLists();
  }, []);

  // Create a new list
  const handleCreateList = async () => {
    if (!newListName) return;
    try {
      const token = localStorage.getItem("token");
      await api.post(
        "/todolists",
        { title: newListName },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      setNewListName("");
      onClose();
      fetchLists();
      toast({ title: "List created!", status: "success" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error creating list", status: "error" });
    }
  };


  // Delete a list (with loading state)
  
  const handleDeleteList = async () => {
    if (deleteListId === null) return;
    try {
      setIsDeleting(true);
      const token = localStorage.getItem("token");
      await api.delete(`/todolists/${deleteListId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setDeleteListId(null);
      onDeleteClose();
      fetchLists();
      toast({ title: "List deleted", status: "success" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error deleting list", status: "error" });
      } finally {
      setIsDeleting(false);
    }
  };  


  // Rename a list (with loading state)
  const handleRenameList = async () => {
    if (!renameListName.trim() || renameListId === null) return;
    try {
      setIsRenaming(true);
      await api.patch(`/todolists/${renameListId}`, { title: renameListName });
      setRenameListId(null);
      setRenameListName("");
      onRenameClose();
      fetchLists();
      toast({ title: "List renamed", status: "success" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error renaming list", status: "error" });
    } finally {
      setIsRenaming(false);
    }
  };

  return (
    <VStack align="stretch" spacing={6} p={6}>
      <Heading size="lg">Your Todo Lists</Heading>

      <Button colorScheme="blue" onClick={onOpen} alignSelf="flex-start">
        + Create New List
      </Button>

      {/* Show lists */}
      <SimpleGrid columns={[1, 2, 3]} spacing={6}>
        {lists.length > 0 ? (
          lists.map((list) => (
            <Box
              key={list.id}
              p={6}
              rounded="2xl"
              shadow="md"
              borderWidth="1px"
              _hover={{ shadow: "lg", bg: "gray.50" }}
            >
              <Flex justify="space-between" align="center">
                {/* Only title is clickable */}
                <Link href={`/lists/${list.id}`} style={{ textDecoration: "none" }}>
                  <Heading size="md" cursor="pointer" _hover={{ color: "blue.600" }}>
                    {list.title}
                  </Heading>
                </Link>
      
                {/* Buttons stay OUTSIDE link */}
                <Flex gap={2}>
                  <IconButton
                    aria-label="Rename"
                   icon={<FiEdit />}
                    size="sm"
                    onClick={() => {
                      setRenameListId(list.id);
                      setRenameListName(list.title);
                      onRenameOpen();
                    }}
                  />
                  <IconButton
                   aria-label="Delete"
                    icon={<FiTrash2 />}
                    size="sm"
                    colorScheme="red"
                    onClick={() => {
                      setDeleteListId(list.id);
                      onDeleteOpen();
                    }}
                  />
                </Flex>
              </Flex>

              {/* Subtitle also clickable */}
              <Link href={`/lists/${list.id}`} style={{ textDecoration: "none" }}>
                <Text mt={2} fontSize="sm" color="gray.500" cursor="pointer">
                  Click to view tasks →
                </Text>
              </Link>
            </Box>
          ))
    ) : (
      <Box
        textAlign="center"
        p={10}
        borderWidth={2}
        borderStyle="dashed"
        rounded="2xl"
        color="gray.500"
      >
        <Heading size="md" mb={2}>
          No lists yet
        </Heading>
        <Text mb={4}>Start by creating your first to-do list 🚀</Text>
        <Button colorScheme="blue" onClick={onOpen}>
          + Create New List
        </Button>
      </Box>
    )}
    </SimpleGrid>


      {/* Create List Modal */}
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create New List</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Input
              placeholder="Enter list name"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={handleCreateList}>
              Create
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Rename List Modal */}
      <Modal isOpen={isRenameOpen} onClose={onRenameClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Rename List</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Input
              placeholder="Enter new name"
              value={renameListName}
              onChange={(e) => setRenameListName(e.target.value)}
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onRenameClose}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleRenameList}
              isLoading={isRenaming}
            >
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Delete List</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            Are you sure you want to delete this list? This action cannot be
            undone.
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onDeleteClose}>
              Cancel
            </Button>
            <Button
              colorScheme="red"
              onClick={handleDeleteList}
              isLoading={isDeleting}
            >
              Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  );
}
