// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { registerUser } from "@/lib/auth";
// import {
//   Box,
//   Button,
//   FormControl,
//   FormLabel,
//   Input,
//   Heading,
//   InputGroup,
//   InputRightElement,
// } from "@chakra-ui/react";
// import { useToast } from "@chakra-ui/toast";
// import { motion } from "framer-motion";
// import api from "@/lib/api";

// export default function RegisterPage() {
//   const [username, setUsername] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const toast = useToast();
//   const router = useRouter();

//   const handleRegister = async () => {
//     if (!username || !email || !password) {
//       toast({
//         title: "Missing fields",
//         description: "Username, email, and password are required.",
//         status: "warning",
//       });
//       return;
//     }
//     try {
//       setLoading(true);
//       await api.post("/auth/register", { username, email, password });
//       toast({ title: "Registration successful!", status: "success" });
//       router.push("/login");
//     } catch (err: any) {
//       toast({
//         title: "Registration failed",
//         description: err.response?.data?.message || "Something went wrong",
//         status: "error",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const MotionBox = motion(Box);

//   return (
//     <MotionBox
//       maxW="md"
//       mx="auto"
//       mt={20}
//       p={8}
//       borderWidth={1}
//       borderRadius="2xl"
//       boxShadow="2xl"
//       bg="black"
//       initial={{ opacity: 0, y: 30 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.6 }}
//     >
//       <Heading mb={6} textAlign="center" color="teal.600">
//         Create an Account
//       </Heading>

//       <FormControl mb={4} isRequired>
//         <FormLabel>Username</FormLabel>
//         <Input
//           value={username}
//           onChange={(e) => setUsername(e.target.value)}
//           type="text"
//           placeholder="Enter your username"
//         />
//       </FormControl>

//       <FormControl mb={4} isRequired>
//         <FormLabel>Email</FormLabel>
//         <Input
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           type="email"
//           placeholder="Enter your email"
//         />
//       </FormControl>

//       <FormControl mb={6} isRequired>
//         <FormLabel>Password</FormLabel>  
//         <InputGroup>
//           <Input
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             type={showPassword ? "text" : "password"}
//             placeholder="Enter your password"
//           />
//           <InputRightElement width="4.5rem">
//             <Button
//               h="1.5rem"
//               size="sm"
//               variant="ghost"
//               onClick={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? "Hide" : "Show"}
//             </Button>
//           </InputRightElement>
//         </InputGroup>
//       </FormControl>

//       <Button
//         colorScheme="teal"
//         w="full"
//         size="lg"
//         onClick={handleRegister}
//         isLoading={loading}
//         _hover={{ transform: "scale(1.02)" }}
//         transition="all 0.2s"
//       >
//         Register
//       </Button>
//     </MotionBox>
//   );
// }

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/auth";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Heading,
} from "@chakra-ui/react";
import { useToast } from "@chakra-ui/toast";
import api from "@/lib/api";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  const handleRegister = async () => {
    if (!username || !email || !password) {
      toast({
        title: "Missing fields",
        description: "Username and email and password are required",
        status: "warning",
      });
      return;
    }
    try {
      setLoading(true);
      await api.post("/auth/register", {username, email, password });
      toast({ title: "Registration successful!", status: "success" });
      router.push("/login"); // 👈 redirect after success
    } catch (err: any) {
      toast({
        title: "Registration failed",
        description: err.response?.data?.message || "Something went wrong",
        status: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      maxW="md"
      mx="auto"
      mt={20}
      p={6}
      borderWidth={1}
      borderRadius="lg"
      boxShadow="lg"
    >
      <Heading mb={6}>Register</Heading>

      <FormControl mb={4}>
        <FormLabel>Username</FormLabel>
        <Input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          type="text"
        />
      </FormControl>

      <FormControl mb={4}>
        <FormLabel>Email</FormLabel>
        <Input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
        />
      </FormControl>

      <FormControl mb={4}>
        <FormLabel>Password</FormLabel>
        <Input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
        />
      </FormControl>

      <Button
        colorScheme="teal"
        w="full"
        onClick={handleRegister}
        isLoading={loading}
      >
        Register
      </Button>
    </Box>
  );
}
