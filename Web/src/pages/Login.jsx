import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { login, error, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const userData = await login(email, password);
      console.log("Usuario autenticado:", userData);

      // Redirige según rol 
      if (userData.rol === "admin") navigate("/admin");
      else if (userData.rol === "cliente") navigate("/cliente");
      else if (userData.rol === "tecnico") navigate("/tecnico");
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const EyeIcon = () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );

  const EyeOffIcon = () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  );

  const MailIcon = () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );

  const LockIcon = () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  );

  const LoaderIcon = () => (
    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-900 p-4 relative overflow-hidden">
      {/* Elementos decorativos de fondo con colores Konexion MÁS VISIBLES */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradiente animado naranja MÁS INTENSO */}
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-gradient-radial from-orange-500/40 via-orange-500/20 to-transparent rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-radial from-orange-600/35 via-orange-600/15 to-transparent rounded-full blur-3xl animate-float-delayed"></div>

        {/* Acentos naranjas adicionales */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-orange-500/15 via-orange-500/5 to-transparent rounded-full blur-3xl"></div>

        {/* Líneas decorativas animadas MÁS VISIBLES */}
        <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent animate-slide-right"></div>
        <div className="absolute bottom-1/3 right-0 w-full h-px bg-gradient-to-l from-transparent via-orange-500/40 to-transparent animate-slide-left"></div>

        {/* Partículas flotantes MÁS BRILLANTES */}
        <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-orange-500/60 rounded-full animate-particle-1 shadow-lg shadow-orange-500/50"></div>
        <div className="absolute top-2/3 right-1/3 w-3 h-3 bg-orange-500/50 rounded-full animate-particle-2 shadow-lg shadow-orange-500/40"></div>
        <div className="absolute bottom-1/4 left-1/2 w-2 h-2 bg-orange-500/70 rounded-full animate-particle-3 shadow-lg shadow-orange-500/60"></div>
        <div
          className="absolute top-1/2 right-1/4 w-2 h-2 bg-orange-500/60 rounded-full animate-particle-1"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute bottom-1/2 left-1/3 w-2.5 h-2.5 bg-orange-500/50 rounded-full animate-particle-2"
          style={{ animationDelay: "3s" }}
        ></div>
      </div>

      {/* Tarjeta de Login */}
      <div className="relative w-full max-w-md z-10">
        {/* Efecto de brillo exterior MÁS VISIBLE */}
        <div className="absolute -inset-1 bg-gradient-to-r from-orange-500/60 via-orange-600/70 to-orange-500/60 rounded-3xl blur-2xl opacity-50 animate-pulse-slow"></div>

        <div className="relative bg-gradient-to-br from-zinc-900 to-black border border-zinc-800/50 backdrop-blur-xl shadow-2xl rounded-3xl p-8 overflow-hidden">
          {/* Efecto de luz interior MÁS INTENSO */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-orange-600/15 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

          {/* Header con Logo MÁS GRANDE */}
          <div className="text-center mb-8 relative">
            {/* Contenedor del logo con animación */}
            <div className="inline-flex items-center justify-center mb-6 group">
              <div className="relative">
                {/* Círculo de fondo animado MÁS GRANDE Y VISIBLE */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/40 to-orange-600/40 rounded-3xl blur-2xl group-hover:blur-3xl transition-all duration-500 animate-pulse-slow scale-110"></div>

                {/* Anillo exterior brillante */}
                <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/30 via-orange-600/40 to-orange-500/30 rounded-3xl blur-xl animate-spin-slow"></div>

                {/* Contenedor del logo MÁS GRANDE */}
                <div className="relative bg-gradient-to-br from-zinc-800 to-zinc-900 p-6 rounded-3xl border-2 border-orange-500/30 shadow-2xl shadow-orange-500/30 group-hover:scale-105 group-hover:border-orange-500/50 transition-all duration-500">
                  <img
                    src="/Logo_Empresa.png"
                    alt="Konexion Logo"
                    className="w-32 h-32 object-contain drop-shadow-2xl group-hover:drop-shadow-[0_0_30px_rgba(240,90,34,0.8)] transition-all duration-500"
                  />
                </div>

                {/* Anillo decorativo MÁS VISIBLE */}
                <div className="absolute -inset-3 border-2 border-orange-500/40 rounded-[2rem] group-hover:border-orange-500/60 transition-all duration-500 animate-spin-slow"></div>

                {/* Destellos de luz */}
                <div className="absolute top-0 left-1/2 w-1 h-8 bg-gradient-to-b from-orange-500/60 to-transparent -translate-x-1/2 -translate-y-4 animate-pulse-slow"></div>
                <div
                  className="absolute bottom-0 left-1/2 w-1 h-8 bg-gradient-to-t from-orange-500/60 to-transparent -translate-x-1/2 translate-y-4 animate-pulse-slow"
                  style={{ animationDelay: "1s" }}
                ></div>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">
              Bienvenido
            </h2>
            <p className="text-zinc-400 text-sm">
              Ingresa tus credenciales para continuar
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm mb-6 animate-shake backdrop-blur-sm">
              {error}
            </div>
          )}

          {/* Inputs */}
          <div className="space-y-5 relative">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <span className="text-orange-500">
                  <MailIcon />
                </span>
                Correo electrónico
              </label>
              <div className="relative group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3.5 bg-zinc-900/50 border border-zinc-700/50 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 transition-all duration-300 group-hover:border-zinc-600/50 placeholder-zinc-500"
                  placeholder="tu@correo.com"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <span className="text-orange-500">
                  <LockIcon />
                </span>
                Contraseña
              </label>
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3.5 bg-zinc-900/50 border border-zinc-700/50 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 transition-all duration-300 group-hover:border-zinc-600/50 pr-12 placeholder-zinc-500"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-orange-500 transition-all duration-300"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* Recordar y Olvidé contraseña */}
            <div className="flex items-center justify-between text-sm pt-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-zinc-600 bg-zinc-900 text-orange-500 focus:ring-2 focus:ring-orange-500/50 cursor-pointer transition-all"
                />
                <span className="text-zinc-400 group-hover:text-zinc-300 transition-colors">
                  Recordarme
                </span>
              </label>
              <button
                type="button"
                className="text-orange-500 hover:text-orange-400 font-medium transition-colors hover:underline decoration-orange-500/50"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            {/* Botón de Login */}
            <form onSubmit={handleLogin} className="w-full">
              <button
                type="submit"
                disabled={isSubmitting || loading}
                className="relative w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/50 transform transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 overflow-hidden group mt-6"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>

                <span className="relative z-10 flex items-center gap-2">
                  {isSubmitting || loading ? (
                    <>
                      <LoaderIcon />
                      Iniciando sesión...
                    </>
                  ) : (
                    <>
                      Iniciar Sesión
                      <svg
                        className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </>
                  )}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* CSS para animaciones personalizadas */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -30px) scale(1.1); }
        }
        
        @keyframes float-delayed {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-30px, 30px) scale(1.1); }
        }
        
        @keyframes slide-right {
          0% { transform: translateX(-100%); opacity: 0; }
          50% { opacity: 0.5; }
          100% { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes slide-left {
          0% { transform: translateX(100%); opacity: 0; }
          50% { opacity: 0.4; }
          100% { transform: translateX(-100%); opacity: 0; }
        }
        
        @keyframes particle-1 {
          0%, 100% { transform: translate(0, 0); opacity: 0.6; }
          50% { transform: translate(50px, -100px); opacity: 1; }
        }
        
        @keyframes particle-2 {
          0%, 100% { transform: translate(0, 0); opacity: 0.5; }
          50% { transform: translate(-70px, 80px); opacity: 0.9; }
        }
        
        @keyframes particle-3 {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.7; }
          50% { transform: translate(40px, -60px) scale(1.5); opacity: 1; }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
        
        .animate-float {
          animation: float 20s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float-delayed 25s ease-in-out infinite;
        }
        
        .animate-slide-right {
          animation: slide-right 8s linear infinite;
        }
        
        .animate-slide-left {
          animation: slide-left 10s linear infinite;
        }
        
        .animate-particle-1 {
          animation: particle-1 15s ease-in-out infinite;
        }
        
        .animate-particle-2 {
          animation: particle-2 18s ease-in-out infinite;
        }
        
        .animate-particle-3 {
          animation: particle-3 12s ease-in-out infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
        
        .animate-spin-slow {
          animation: spin-slow 10s linear infinite;
        }
        
        .bg-gradient-radial {
          background: radial-gradient(circle, var(--tw-gradient-stops));
        }
      `}</style>
    </div>
  );
}
