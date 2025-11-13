import { SignupForm } from "../components/SignupForm";

export default function SignupPage() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        <SignupForm />
      </div>
    </main>
  );
}
