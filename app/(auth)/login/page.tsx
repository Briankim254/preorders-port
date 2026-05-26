import { LoginForm } from "@/components/forms/login-form";

export const metadata = {
  title: "Sign in — B&W Admin",
};

export default function LoginPage() {
  return (
    <div className="min-h-svh bg-background flex items-center justify-center px-4">
      <LoginForm />
    </div>
  );
}
