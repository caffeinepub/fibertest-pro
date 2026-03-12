import { Shield } from "lucide-react";
import { Button } from "../components/ui/button";

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-md w-full mx-4 text-center">
        <div className="flex justify-center mb-4">
          <div className="bg-blue-600 rounded-full p-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          FiberTest Pro
        </h1>
        <p className="text-slate-500 mb-8">
          Fiber optic cable testing and documentation platform
        </p>
        <Button
          data-ocid="login.primary_button"
          size="lg"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          onClick={onLogin}
        >
          Sign In with Internet Identity
        </Button>
        <p className="text-xs text-slate-400 mt-4">
          Secure, decentralized authentication
        </p>
      </div>
    </div>
  );
}
