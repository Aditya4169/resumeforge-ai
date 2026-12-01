import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true
})

// FIX: server ka asli message (jaise "Account already exists...") nikalta hai.
// Server band ho ya network error ho to ek saaf message deta hai.
function getErrorMessage(err, fallbackMessage){
    if(err.response){
        return err.response.data?.message || fallbackMessage;
    }
    return "Cannot reach the server. Please try again.";
}


export async function register({username, email, password}){
    try{
        const response = await api.post('/api/auth/register', {
            username, email, password
        })

        return response.data
    }
    catch(err){
        console.log(err);
        // FIX: error ko pakad kar chhupane ki jagah aage bhejo, taaki useAuth.js use dikha sake
        throw new Error(getErrorMessage(err, "Registration failed."));
    }
}

export async function login({email, password}){
    try{
        const response  = await api.post("/api/auth/login", {
            email, password
        })
        return response.data;
    }
    catch(err){
        console.log(err); 
        throw new Error(getErrorMessage(err, "Login failed."));
    }

}

export async function logout(){
    try{
        const response = await api.get("/api/auth/logout")
        return response.data
    }catch(err){
        console.log(err);
        throw new Error(getErrorMessage(err, "Logout failed."));
    }
}

export async function getMe(){
    try{
        const response = await api.get("/api/auth/get-me")
        return response.data;
        
    }
    catch(err){
        // getMe ka 401 normal hai (user login nahi hai), isliye yahan sirf throw karte hain.
        // useAuth.js ka catch usse sambhal leta hai aur user ko null set karta hai.
        throw new Error(getErrorMessage(err, "Could not fetch user."));
    }
}