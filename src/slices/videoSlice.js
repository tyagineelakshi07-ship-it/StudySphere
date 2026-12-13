import { createSlice } from "@reduxjs/toolkit";

// Redux Toolkit "slice" = the state + the functions (reducers) that change it.
// The list starts empty: users add their own study videos.
export const initialState = {
  videos: [],
};

const videoSlice = createSlice({
  name: "videos",
  initialState,
  reducers: {
    // action.payload = { title, url, subject }
    // Redux Toolkit uses a library called Immer, so we may write
    // "state.videos.push(...)" and it still updates the state safely.
    addVideo: (state, action) => {
      state.videos.push({
        ...action.payload,
        id: Date.now(),
        completed: false,
      });
    },

    // action.payload = { id, changes }; update an existing saved video
    editVideo: (state, action) => {
      const { id, changes } = action.payload;
      const video = state.videos.find((item) => item.id === id);
      if (video) {
        Object.assign(video, changes);
      }
    },

    // action.payload = the video id
    toggleVideo: (state, action) => {
      const video = state.videos.find((item) => item.id === action.payload);
      if (video) {
        video.completed = !video.completed;
      }
    },

    deleteVideo: (state, action) => {
      state.videos = state.videos.filter((item) => item.id !== action.payload);
    },

    // Used by "Reset all data" in Settings
    clearVideos: (state) => {
      state.videos = [];
    },
  },
});

export const { addVideo, editVideo, toggleVideo, deleteVideo, clearVideos } = videoSlice.actions;

export default videoSlice.reducer;
