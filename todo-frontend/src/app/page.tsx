"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import {
  Box,
  Button,
  Heading,
  Text,
  VStack,
  HStack,
  Icon,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { CheckCircleIcon } from "@chakra-ui/icons";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.push("/dashboard");
    }
  }, [router]);

  // Motion wrappers
  const MotionBox = motion(Box);
  const MotionVStack = motion(VStack);
  const MotionButton = motion(Button);

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bgGradient="linear(to-r, teal.500, blue.600)"
      color="white"
      px={6}
      position="relative"
      overflow="hidden"
    >
      {/* Animated floating background shapes */}
      <MotionBox
        position="absolute"
        top="-100px"
        left="-100px"
        w="300px"
        h="300px"
        rounded="full"
        bg="whiteAlpha.200"
        animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <MotionBox
        position="absolute"
        bottom="-120px"
        right="-120px"
        w="280px"
        h="280px"
        rounded="full"
        bg="whiteAlpha.100"
        animate={{ y: [0, -20, 0], x: [0, -15, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />

      <MotionVStack
        spacing={6}
        textAlign="center"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        zIndex={1}
      >
        <Heading size="2xl">
          Welcome to <Text as="span" color="yellow.300">To-Do App 🚀</Text>
        </Heading>
        <Text fontSize="lg" maxW="600px">
          <b>Organize</b> your tasks, <b>stay productive</b>, and{" "}
          <b>collaborate</b> with others seamlessly.
        </Text>

        {/* Feature highlights */}
        <HStack spacing={8} mt={4}>
          <VStack spacing={1}>
            <Icon as={CheckCircleIcon} boxSize={6} color="yellow.300" />
            <Text fontSize="sm">Smart Task Lists</Text>
          </VStack>
          <VStack spacing={1}>
            <Icon as={CheckCircleIcon} boxSize={6} color="yellow.300" />
            <Text fontSize="sm">Real-time Collaboration</Text>
          </VStack>
          <VStack spacing={1}>
            <Icon as={CheckCircleIcon} boxSize={6} color="yellow.300" />
            <Text fontSize="sm">Track Progress</Text>
          </VStack>
        </HStack>

        {/* Action buttons with animation */}
        <HStack spacing={4} mt={6}>
          <MotionButton
            size="lg"
            colorScheme="whiteAlpha"
            bg="white"
            color="teal.600"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300 }}
            onClick={() => router.push("/login")}
          >
            Login
          </MotionButton>
          <MotionButton
            size="lg"
            variant="outline"
            borderColor="white"
            color="white"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300 }}
            onClick={() => router.push("/register")}
          >
            Register
          </MotionButton>
        </HStack>
      </MotionVStack>
    </Box>
  );
}
