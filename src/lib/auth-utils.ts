import { getServerSession } from "next-auth";

export async function getBypassSession() {
    if (process.env.BYPASS_AUTH === "true") {
        return {
            user: {
                email: process.env.MOCK_USER_EMAIL || "admin@local.test",
                name: "Mock User"
            }
        };
    }
    return await getServerSession();
}
