"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated, logout, getuser} from "@/lib/auth";
import {
  Box,
  Flex,
  Heading,
  Spacer,
  Button,
  Text,
  Spinner,
} from "@chakra-ui/react";
import { MoonIcon, SunIcon } from "@chakra-ui/icons";
import { useColorMode, IconButton } from "@chakra-ui/react";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const { colorMode, toggleColorMode } = useColorMode();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
    } else {
      // If you have a /me endpoint, fetch user info here
      const user = getuser(); // localStorage version
      if (user?.email) setUserEmail(user.email);
    }
    setCheckingAuth(false);
  }, [router]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (checkingAuth) {
    return (
      <Box
        h="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Spinner size="xl" />
      </Box>
    );
  }

  return (
    <Box minH="100vh">
      {/* Navbar */}
      <Flex
        as="nav"
        bg="teal.500"
        color="white"
        p={4}
        align="center"
        boxShadow="md"
      >
        <Heading size="md" cursor="pointer" onClick={() => router.push("/dashboard")}>
          Arc Todo
        </Heading>
        <Spacer />
        {userEmail && <Text mr={4}>Hi, {userEmail}</Text>}
        <IconButton
          aria-label="Toggle dark mode"
          icon={colorMode === "light" ? <MoonIcon /> : <SunIcon />}
          onClick={toggleColorMode}
          mr={3}
          variant="ghost"
          color="white"
        />
        <Button colorScheme="red" size="sm" onClick={handleLogout}>
          Logout
        </Button>
      </Flex>

      {/* Page Content */}
      <Box p={6}>{children}</Box>
    </Box>
  );
}
