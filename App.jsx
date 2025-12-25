import React, { useState, createContext, useContext } from "react";

/* ================= CONTEXT ================= */
const MovieContext = createContext();

const MovieProvider = ({ children }) => {
  const [movies, setMovies] = useState([
    { id: 1, title: "Inception", genre: "Sci-Fi", rating: 9 },
    { id: 2, title: "Interstellar", genre: "Sci-Fi", rating: 8.5 },
    { id: 3, title: "Titanic", genre: "Romance", rating: 8 }
  ]);

  const addMovie = (movie) =>
    setMovies([...movies, { ...movie, id: Date.now() }]);

  const updateMovie = (updatedMovie) =>
    setMovies(
      movies.map((m) => (m.id === updatedMovie.id ? updatedMovie : m))
    );

  return (
    <MovieContext.Provider value={{ movies, addMovie, updateMovie }}>
      {children}
    </MovieContext.Provider>
  );
};

/* ================= FORM ================= */
const MovieForm = ({ editingMovie, setEditingMovie, notify }) => {
  const { addMovie, updateMovie } = useContext(MovieContext);

  const [form, setForm] = useState(
    editingMovie || { title: "", genre: "", rating: "" }
  );

  const submit = (e) => {
    e.preventDefault();

    if (!form.title || !form.genre || !form.rating) {
      notify("❌ All fields are required");
      return;
    }

    if (editingMovie) {
      updateMovie(form);
      notify("✅ Movie updated successfully");
      setEditingMovie(null);
    } else {
      addMovie(form);
      notify("✅ Movie added successfully");
    }

    setForm({ title: "", genre: "", rating: "" });
  };

  return (
    <form onSubmit={submit} style={styles.form}>
      <h3>{editingMovie ? "Edit Movie" : "Add Movie"}</h3>

      <input
        placeholder="Movie Title"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />

      <input
        placeholder="Genre"
        value={form.genre}
        onChange={(e) => setForm({ ...form, genre: e.target.value })}
      />

      <input
        type="number"
        placeholder="Rating"
        value={form.rating}
        onChange={(e) => setForm({ ...form, rating: e.target.value })}
      />

      <button>{editingMovie ? "Update" : "Add"}</button>
    </form>
  );
};

/* ================= DASHBOARD ================= */
const Dashboard = () => {
  const { movies } = useContext(MovieContext);
  const [editingMovie, setEditingMovie] = useState(null);
  const [notification, setNotification] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);

  const perPage = 2;

  const notify = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 2000);
  };

  const filteredMovies = movies.filter((m) =>
    filter ? m.genre.toLowerCase().includes(filter.toLowerCase()) : true
  );

  const paginated = filteredMovies.slice(
    (page - 1) * perPage,
    page * perPage
  );

  return (
    <div style={styles.container}>
      <h2>🎬 Movie Admin Dashboard</h2>

      {notification && <p style={styles.notify}>{notification}</p>}

      <MovieForm
        editingMovie={editingMovie}
        setEditingMovie={setEditingMovie}
        notify={notify}
      />

      <input
        placeholder="Filter by Genre"
        onChange={(e) => setFilter(e.target.value)}
        style={styles.filter}
      />

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Genre</th>
            <th>Rating</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {paginated.map((m) => (
            <tr key={m.id}>
              <td>{m.title}</td>
              <td>{m.genre}</td>
              <td>{m.rating}</td>
              <td>
                <button onClick={() => setEditingMovie(m)}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={styles.pagination}>
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>
        <span> Page {page} </span>
        <button
          disabled={page * perPage >= filteredMovies.length}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

/* ================= APP ================= */
export default function App() {
  return (
    <MovieProvider>
      <Dashboard />
    </MovieProvider>
  );
}

/* ================= STYLES ================= */
const styles = {
  container: { padding: 20, fontFamily: "Arial" },
  form: {
    display: "flex",
    gap: 10,
    marginBottom: 20
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 10
  },
  notify: {
    color: "green",
    fontWeight: "bold"
  },
  filter: {
    marginBottom: 10,
    padding: 5
  },
  pagination: {
    marginTop: 10
  }
};
