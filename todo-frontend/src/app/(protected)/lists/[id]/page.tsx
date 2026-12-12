"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Box,
  Button,
  Checkbox,
  Flex,
  Heading,
  IconButton,
  Input,
  Spinner,
  Text,
  useToast,
} from "@chakra-ui/react";
import { DeleteIcon, AddIcon } from "@chakra-ui/icons";
import { FiUserMinus } from "react-icons/fi";
import { getToken, isAuthenticated } from "@/lib/auth";

export default function ListPage() {
  const { id } = useParams();
  const [list, setList] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState("");
  const [collaborators, setCollaborators] = useState<any[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  const toast = useToast();
  const router = useRouter();

  // Protect route
  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
    }
  }, [router]);

  const fetchList = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/todolists/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!res.ok) throw new Error("Failed to fetch list");
      const data = await res.json();
      setList(data);
    } catch (err: any) {
      toast({ title: "Error fetching list", status: "error" });
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!newTask.trim()) return;
    try {
      const token = getToken();
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/task`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: newTask, listId: Number(id) }),
      });
      if (!res.ok){
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to add task");
      }
      setNewTask("");
      await fetchList();
    } catch {
      toast({ title: "Error adding task", status: "error" });
    }
  };

  const toggleTask = async (taskId: number, isCompleted: boolean) => {
    try {
      const token = getToken();
      const payload = { isCompleted: !isCompleted }; // 👈 must match entity field
      console.log("🔹 Sending update:", payload);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/task/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update task");
      await fetchList();
    } catch (e){
      console.error(e);
      toast({ title: "Error updating task", status: "error" });
    }
  };

  const deleteTask = async (taskId: number) => {
    try {
      const token = getToken();
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/task/${taskId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to delete task");
      fetchList();
    } catch {
      toast({ title: "Error deleting task", status: "error" });
    }
  };

  // --- Collaborators ---
  const fetchCollaborators = async () => {
    try {
      const token = getToken();
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/todolists/${id}/collaborators`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to fetch collaborators");
      const data = await res.json();
      setCollaborators(data);
    } catch {
      toast({ title: "Error loading collaborators", status: "error" });
    }
  };

  const inviteCollaborator = async () => {
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      const token = getToken();
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/todolists/${id}/invite`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email: inviteEmail }),
        }
      );
      if (!res.ok) throw new Error("Failed to invite");
      toast({ title: "Invitation sent", status: "success" });
      setInviteEmail("");
      fetchCollaborators();
    } catch {
      toast({ title: "Error sending invite", status: "error" });
    } finally {
      setInviting(false);
    }
  };

  const removeCollaborator = async (userId: number) => {
    try {
      const token = getToken();
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/todolists/${id}/collaborators/${userId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to remove collaborator");
      fetchCollaborators();
    } catch {
      toast({ title: "Error removing collaborator", status: "error" });
    }
  };

  useEffect(() => {
    fetchList();
    fetchCollaborators();
  }, [id]);

  if (loading) return <Spinner />;

  if (!list) return <Text>List not found</Text>;

  return (
    <Box p={8}>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading>{list.title}</Heading>
        <Flex gap={3}>
          <Button
           variant="outline"
           onClick={() => router.push(`/lists/${id}/activity`)}
          >
            View Activity Log
          </Button>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            Back to Dashboard
          </Button>
        </Flex>
      </Flex>

      {/* Add new task */}
      <Flex mb={6}>
        <Input
          placeholder="New task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          mr={2}
        />
        <Button colorScheme="teal" onClick={addTask}>
          Add
        </Button>
      </Flex>

      {/* Task list */}
      {!list?.tasks || list.tasks.length === 0 ? (
        <Text>No tasks yet. Add one! 🚀</Text>
      ) : (
        list.tasks.map((task: any) => (
          <Flex
            key={task.id}
            align="center"
            p={3}
            mb={2}
            borderWidth={1}
            borderRadius="md"
            boxShadow="sm"
            justify="space-between"
          >
            <Checkbox
              isChecked={task.isCompleted}
              onChange={() => toggleTask(task.id, task.isCompleted)}
            >
              <Text as={task.isCompleted ? "del" : undefined}>{task.title}</Text>
            </Checkbox>
            <IconButton
              aria-label="Delete"
              icon={<DeleteIcon />}
              size="sm"
              colorScheme="red"
              onClick={() => deleteTask(task.id)}
            />
          </Flex>
        ))
      )}

      {/* Collaborators Section */}
      <Box mt={10}>
        <Heading size="md" mb={4}>
          Collaborators
        </Heading>

        <Flex mb={4}>
          <Input
            placeholder="Enter email to invite"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            mr={2}
          />
          <Button
            leftIcon={<AddIcon />}
            colorScheme="blue"
            onClick={inviteCollaborator}
            isLoading={inviting}
          >
            Invite
          </Button>
        </Flex>

        {collaborators.length === 0 ? (
          <Text color="gray.500">No collaborators yet</Text>
        ) : (
          collaborators.map((user) => (
            <Flex
              key={user.id}
              align="center"
              justify="space-between"
              p={3}
              borderWidth={1}
              borderRadius="md"
              mb={2}
            >
              <Text>{user.email}</Text>
              <IconButton
                aria-label="Remove collaborator"
                icon={<FiUserMinus />}
                size="sm"
                colorScheme="red"
                onClick={() => removeCollaborator(user.id)}
              />
            </Flex>
          ))
        )}
      </Box>
    </Box>
  );
}
