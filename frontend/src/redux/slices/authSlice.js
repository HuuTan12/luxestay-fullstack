import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { toast } from 'react-toastify';
import { authService } from '../../services/auth.service.js';

// Đọc sẵn user từ localStorage (để bấm F5 không bị mất phiên đăng nhập)
const savedUser = localStorage.getItem("user");
const initialState = {
    user: savedUser ? JSON.parse(savedUser) : null,
}

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  try {
    await authService.logout();
  } catch (err) {
    console.warn("Logout API:", err?.message);
  } finally {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  }
}
)

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Action chạy đồng bộ khi đăng nhập thành công
        setLoginSuccess: (state, action) => {
      const { user, accessToken } = action.payload;
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("accessToken", accessToken);
      localStorage.removeItem("refreshToken");
      state.user = user;
    },
    updateUserInfo: (state, action) => {
  state.user = action.payload;
  localStorage.setItem("user", JSON.stringify(action.payload));
},
  },
  extraReducers: (builder) => {
    // Khi logoutUser chạy xong -> xóa user khỏi Redux Store
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      toast.info("Đã đăng xuất tài khoản!");
    });
  

  }
});

export const {setLoginSuccess,updateUserInfo} = authSlice.actions

export default authSlice.reducer