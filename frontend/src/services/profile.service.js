
import api from "./api";

const getProfile = async () => {
    const response = await api.get("/profile");
    return response.data;
};

const updateProfile = async (profileData) => {
    const response = await api.put("/profile", profileData);
    return response.data;
};

const uploadProfileImage = async (imageFile) => {
    const formData = new FormData();
    formData.append("profile_image", imageFile);

    const response = await api.post("/profile/image", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });

    return response.data;
};

const profileService = {
    getProfile,
    updateProfile,
    uploadProfileImage
};

export default profileService;
