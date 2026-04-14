import { useState, type FormEvent } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store";
import { register, clearAuthError } from "@/store/authSlice";
import patinhoLogo from "@/assets/patinho-logo.png";
import BirthDateInput from "@/components/shared/BirthDateInput";

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    birth_date: "",
    password: "",
  });
  const [ageConfirmed, setAgeConfirmed] = useState(false);

  const redirect = new URLSearchParams(location.search).get("redirect") || "/";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ageConfirmed) return;
    dispatch(clearAuthError());
    const result = await dispatch(register(form));
    if (register.fulfilled.match(result)) {
      navigate(redirect, { replace: true });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <img src={patinhoLogo} alt="Patinho" className="auth-logo-image" />
        <h1 className="auth-title">Criar conta</h1>
        <p className="auth-subtitle">30 segundos e você já tá dentro</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Nome</label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
              minLength={3}
            />
          </div>

          <div className="form-group">
            <label>E-mail</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Telefone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="(11) 99999-9999"
              required
            />
          </div>

          <div className="form-group">
            <label>Data de nascimento</label>
            <BirthDateInput
              value={form.birth_date}
              onChange={(iso) => setForm({ ...form, birth_date: iso })}
            />
          </div>

          <div className="form-group">
            <label>Senha</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => setAgeConfirmed(e.target.checked)}
              required
            />
            <span>Confirmo que tenho 18 anos ou mais</span>
          </label>

          {error && <div className="alert alert-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading || !ageConfirmed}
          >
            {loading ? "Criando conta..." : "Criar conta"}
          </button>
        </form>

        <p className="auth-footer">
          Já tem conta?{" "}
          <Link to={`/login${location.search}`} className="auth-link">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
