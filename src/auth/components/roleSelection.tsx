import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, Users, GraduationCap, ArrowRight } from "lucide-react";

export default function RoleSelection() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const roles = [
    {
      id: "dean",
      title: "Dean",
      description: "Request confirmation as a Dean",
      icon: Users,
      color: "from-blue-500 to-blue-600",
    },
    {
      id: "hod",
      title: "Head of Department",
      description: "Request confirmation as a HOD",
      icon: GraduationCap,
      color: "from-purple-500 to-purple-600",
    },
    {
      id: "lecturer",
      title: "Lecturer",
      description: "Request confirmation as a Lecturer",
      icon: BookOpen,
      color: "from-indigo-500 to-indigo-600",
    },
  ];

  const handleContinue = () => {
    if (selectedRole) {
      navigate(`/auth/role-confirmation/${selectedRole}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex flex-col items-center justify-center px-4 py-8">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-100/30 rounded-full blur-3xl -z-10" />

      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">UniTimetable</h1>
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Select Your Role
          </h2>
          <p className="text-muted-foreground">
            Choose your role to request confirmation
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {roles.map((role) => {
            const IconComponent = role.icon;
            const isSelected = selectedRole === role.id;

            return (
              <Card
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`cursor-pointer transition-all border-2 ${
                  isSelected
                    ? "border-primary bg-primary/5 shadow-lg"
                    : "border-border hover:border-primary/50 hover:shadow-md"
                }`}
              >
                <CardHeader className="space-y-3">
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-br ${role.color} flex items-center justify-center`}
                  >
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-lg">{role.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{role.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Action Button */}
        <Button
          onClick={handleContinue}
          disabled={!selectedRole}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-12 rounded-lg flex items-center justify-center gap-2"
        >
          Continue
          <ArrowRight className="w-4 h-4" />
        </Button>

        {/* Footer text */}
        <p className="text-xs text-center text-muted-foreground mt-6">
          You will be guided through the confirmation process for your selected
          role.
        </p>
      </div>
    </div>
  );
}
