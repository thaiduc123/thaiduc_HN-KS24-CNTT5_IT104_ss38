import { createSlice, createAsyncThunk} from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import axios from "axios";
import type { Book } from "../components/types";

const API_URL = "http://localhost:8080/Books";

// Async thunks
export const fetchBooks = createAsyncThunk("books/fetchBooks", async () => {
  const res = await axios.get<Book[]>(API_URL);
  return res.data;
});

export const addBook = createAsyncThunk(
  "books/addBook",
  async (book: Omit<Book, "id">) => {
    const res = await axios.post<Book>(API_URL, book);
    return res.data;
  }
);

export const updateBook = createAsyncThunk(
  "books/updateBook",
  async (book: Book) => {
    const res = await axios.put<Book>(`${API_URL}/${book.id}`, book);
    return res.data;
  }
);

export const deleteBook = createAsyncThunk(
  "books/deleteBook",
  async (id: string) => {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  }
);

// Slice
interface BookState {
  books: Book[];
  loading: boolean;
  error: string | null;
}

const initialState: BookState = {
  books: [],
  loading: false,
  error: null,
};

const bookSlice = createSlice({
  name: "books",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBooks.fulfilled, (state, action: PayloadAction<Book[]>) => {
        state.loading = false;
        state.books = action.payload;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Fetch failed";
      })
      .addCase(addBook.fulfilled, (state, action: PayloadAction<Book>) => {
        state.books.unshift(action.payload);
      })
      .addCase(updateBook.fulfilled, (state, action: PayloadAction<Book>) => {
        state.books = state.books.map((b) =>
          b.id === action.payload.id ? action.payload : b
        );
      })
      .addCase(deleteBook.fulfilled, (state, action: PayloadAction<string>) => {
        state.books = state.books.filter((b) => b.id !== action.payload);
      });
  },
});

export default bookSlice.reducer;
