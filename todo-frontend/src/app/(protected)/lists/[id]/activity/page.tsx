"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Divider,
  Spinner,
} from "@chakra-ui/react";

interface Activity {
  id: number;
  action: string;
  created_at: string;
  user_email: string;
}

export default function ActivityLogPage() {
  const { id } = useParams();
  const [logs, setLogs] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await api.get(`/todolists/${id}/activity`);
      setLogs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [id]);

  return (
    <VStack align="stretch" spacing={6}>
      <Heading size="lg">Activity Log</Heading>
      <Divider />

      {loading ? (
        <Box textAlign="center" py={10}>
          <Spinner size="lg" />
          <Text mt={2} color="gray.500">
            Loading activity...
          </Text>
        </Box>
      ) : logs.length > 0 ? (
        <VStack align="stretch" spacing={6} position="relative">
          {logs.map((log, idx) => (
            <HStack key={log.id} align="flex-start" spacing={4} position="relative">
              {/* Timeline dot + line */}
              <Box position="relative">
                <Box
                  w={3}
                  h={3}
                  bg="blue.500"
                  rounded="full"
                  mt={1}
                  zIndex={1}
                />
                {idx !== logs.length - 1 && (
                  <Box
                    position="absolute"
                    top={4}
                    left="6px"
                    w="2px"
                    h="100%"
                    bg="gray.300"
                  />
                )}
              </Box>

              {/* Log Content */}
              <Box flex="1">
                <Text>
                  <Text as="span" fontWeight="bold">
                    {log.user_email}
                  </Text>{" "}
                  {log.action}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  {new Date(log.created_at).toLocaleString()}
                </Text>
              </Box>
            </HStack>
          ))}
        </VStack>
      ) : (
        <Box
          p={8}
          textAlign="center"
          borderWidth={2}
          borderStyle="dashed"
          rounded="2xl"
          color="gray.500"
        >
          <Text>No activity yet. Start by adding tasks or collaborators 📝</Text>
        </Box>
      )}
    </VStack>
  );
}
