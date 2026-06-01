import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ShieldCheck, Rocket, Database, LogOut, Pencil, X } from "lucide-react";
import { api, getApiError } from "./api/client";

type User = {
  id: number;
  full_name: string;
  email: string;
  role: "user" | "admin";
  is_active: boolean;
};

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  owner_id?: number;
};

type ProductForm = {
  name: string;
  description: string;
  price: string;
  stock: string;
};

export default function App() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState("");

  const [authForm, setAuthForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const [productForm, setProductForm] = useState<ProductForm>({
    name: "",
    description: "",
    price: "",
    stock: "",
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<ProductForm>({
    name: "",
    description: "",
    price: "",
    stock: "",
  });

  async function loadProducts() {
    try {
      const productResponse = await api.get<Product[]>("/products/");
      setProducts(productResponse.data);
    } catch (error) {
      setMessage(getApiError(error));
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        loadProducts();
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
  }, []);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    try {
      if (mode === "register") {
        await api.post("/auth/register", {
          full_name: authForm.full_name,
          email: authForm.email,
          password: authForm.password,
        });

        setMessage("Registration successful. Please login now.");
        setMode("login");
        return;
      }

      const formData = new URLSearchParams();
      formData.append("username", authForm.email);
      formData.append("password", authForm.password);

      const response = await api.post("/auth/login", formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      setUser(response.data.user);
      setMessage("Login successful.");
      await loadProducts();
    } catch (error) {
      setMessage(getApiError(error));
    }
  }

  async function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    try {
      await api.post("/products/", {
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
      });

      setProductForm({
        name: "",
        description: "",
        price: "",
        stock: "",
      });

      setMessage("Product created successfully.");
      await loadProducts();
    } catch (error) {
      setMessage(getApiError(error));
    }
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setEditForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
    });
    setMessage("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm({
      name: "",
      description: "",
      price: "",
      stock: "",
    });
  }

  async function updateProduct(id: number) {
    setMessage("");

    try {
      await api.put(`/products/${id}`, {
        name: editForm.name,
        description: editForm.description,
        price: Number(editForm.price),
        stock: Number(editForm.stock),
      });

      setEditingId(null);
      setMessage("Product updated successfully.");
      await loadProducts();
    } catch (error) {
      setMessage(getApiError(error));
    }
  }

  async function deleteProduct(id: number) {
    setMessage("");

    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted successfully.");
      await loadProducts();
    } catch (error) {
      setMessage(getApiError(error));
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setProducts([]);
    setMessage("Logged out successfully.");
  }

  return (
    <main className="app-shell">
      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Backend Developer Intern Assignment</p>
          <h1>Secure REST API with JWT, RBAC, CRUD, Swagger & React UI</h1>
          <p>
            A recruiter-ready demo showing authentication, role-based access,
            scalable backend structure, validation, database persistence, and a
            clean frontend connected to protected APIs.
          </p>

          <div className="stats-grid">
            <div>
              <ShieldCheck size={24} />
              <strong>JWT + RBAC</strong>
              <span>Secure protected APIs</span>
            </div>

            <div>
              <Database size={24} />
              <strong>Postgres Ready</strong>
              <span>SQLAlchemy schema</span>
            </div>

            <div>
              <Rocket size={24} />
              <strong>Dockerized</strong>
              <span>Deployment ready</span>
            </div>
          </div>
        </div>
      </section>

      {message && <div className="message">{message}</div>}

      {!user ? (
        <section className="panel auth-panel">
          <div>
            <p className="eyebrow">
              {mode === "login" ? "Welcome back" : "Create account"}
            </p>
            <h2>{mode === "login" ? "Login to dashboard" : "Register new user"}</h2>
          </div>

          <form onSubmit={handleAuth} className="form-grid">
            {mode === "register" && (
              <input
                placeholder="Full name"
                value={authForm.full_name}
                onChange={(event) =>
                  setAuthForm({
                    ...authForm,
                    full_name: event.target.value,
                  })
                }
                required
              />
            )}

            <input
              placeholder="Email"
              type="email"
              value={authForm.email}
              onChange={(event) =>
                setAuthForm({
                  ...authForm,
                  email: event.target.value,
                })
              }
              required
            />

            <input
              placeholder="Password min 8 chars"
              type="password"
              value={authForm.password}
              onChange={(event) =>
                setAuthForm({
                  ...authForm,
                  password: event.target.value,
                })
              }
              required
              minLength={8}
            />

            <button type="submit">
              {mode === "login" ? "Login" : "Register"}
            </button>
          </form>

          <button
            className="link-button"
            onClick={() => {
              setMessage("");
              setMode(mode === "login" ? "register" : "login");
            }}
          >
            {mode === "login"
              ? "Need an account? Register"
              : "Already registered? Login"}
          </button>
        </section>
      ) : (
        <section className="dashboard-grid">
          <div className="panel user-panel">
            <div>
              <p className="eyebrow">Protected Dashboard</p>
              <h2>Hello, {user.full_name}</h2>
              <p>{user.email}</p>
              <span className="role-pill">Role: {user.role}</span>
            </div>

            <button className="ghost-button" onClick={logout}>
              <LogOut size={16} />
              Logout
            </button>
          </div>

          <div className="panel">
            <p className="eyebrow">Product CRUD</p>
            <h2>Create Product</h2>

            <form onSubmit={addProduct} className="form-grid">
              <input
                placeholder="Product name"
                value={productForm.name}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    name: event.target.value,
                  })
                }
                required
              />

              <input
                placeholder="Description"
                value={productForm.description}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    description: event.target.value,
                  })
                }
                required
              />

              <input
                placeholder="Price"
                type="number"
                value={productForm.price}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    price: event.target.value,
                  })
                }
                required
                min="1"
              />

              <input
                placeholder="Stock"
                type="number"
                value={productForm.stock}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    stock: event.target.value,
                  })
                }
                required
                min="0"
              />

              <button type="submit">Add Product</button>
            </form>
          </div>

          <div className="panel products-panel">
            <p className="eyebrow">Products</p>
            <h2>{user.role === "admin" ? "All Products" : "My Products"}</h2>

            <div className="product-list">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  {editingId === product.id ? (
                    <div className="form-grid">
                      <input
                        placeholder="Product name"
                        value={editForm.name}
                        onChange={(event) =>
                          setEditForm({
                            ...editForm,
                            name: event.target.value,
                          })
                        }
                      />

                      <input
                        placeholder="Description"
                        value={editForm.description}
                        onChange={(event) =>
                          setEditForm({
                            ...editForm,
                            description: event.target.value,
                          })
                        }
                      />

                      <input
                        placeholder="Price"
                        type="number"
                        value={editForm.price}
                        onChange={(event) =>
                          setEditForm({
                            ...editForm,
                            price: event.target.value,
                          })
                        }
                      />

                      <input
                        placeholder="Stock"
                        type="number"
                        value={editForm.stock}
                        onChange={(event) =>
                          setEditForm({
                            ...editForm,
                            stock: event.target.value,
                          })
                        }
                      />

                      <button type="button" onClick={() => updateProduct(product.id)}>
                        Save Changes
                      </button>

                      <button
                        type="button"
                        className="ghost-button"
                        onClick={cancelEdit}
                      >
                        <X size={16} />
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h3>{product.name}</h3>
                        <p>{product.description}</p>
                        <strong>₹{product.price}</strong>{" "}
                        <span>Stock: {product.stock}</span>
                      </div>

                      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        <button
                          className="ghost-button"
                          onClick={() => startEdit(product)}
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          className="danger-button"
                          onClick={() => deleteProduct(product.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))}

              {products.length === 0 && <p>No products yet. Create one above.</p>}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}