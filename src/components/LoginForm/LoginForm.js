"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./LoginForm.module.css";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSubmit = (event) => {
    event.preventDefault();
    // For demo purposes, any email/password combination works
    if (email && password) {
      router.push("/dashboard");
    } else {
      alert("Please enter both email and password");
    }
  };

  return (
    <div className={styles.loginCard}>
      <h1 className={styles.loginTitle}>Welcome back</h1>
      <p className={styles.loginSubtitle}>Sign in to continue to AquaMarinaAdmin</p>
      <form className={styles.loginForm} onSubmit={handleSubmit}>
        <label className={styles.formLabel} htmlFor="email">
          Email address
        </label>
        <input
          className={styles.formInput}
          type="email"
          id="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
        />

        <label className={styles.formLabel} htmlFor="password">
          Password
        </label>
        <input
          className={styles.formInput}
          type="password"
          id="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          required
        />

        <button className={styles.formButton} type="submit">
          Sign in
        </button>
      </form>
    </div>
  );
}