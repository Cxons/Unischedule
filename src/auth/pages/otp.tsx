import { OTPForm } from "../components/OtpForm";

export default function OTPPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      {/* Decorative blur elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl opacity-15" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">
        <OTPForm />
      </div>
    </div>
  );
}
