import { AuthButton } from "@/components/auth-button";
import UserManagement from "@/components/UserManagement";

export default async function Index() {
    return (
        <div className="flex-1 w-full flex flex-col items-center p-8">
            <nav className="w-full flex flex-col items-left border-b border-b-foreground/10">
                <div className="w-full max-w-4xl flex justify-start p-3">
                    <AuthButton/>
                </div>
            </nav>
            <div className="animate-in flex-1 flex flex-col gap-6 w-full max-w-md">
                <main className="mt-8 text-xl font-medium">
                    <UserManagement />
                </main>
            </div>
        </div>
    );
}
