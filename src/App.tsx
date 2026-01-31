import type { User } from "@supabase/supabase-js";
import { Loader2, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import LoginForm from "./features/auth/components/LoginForm";
import BookList from "./features/books/components/BookList";
import supabase from "./utils/supabase";

function App() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setUser(null);
    };

    useEffect(() => {
        // Vérifier la session au chargement
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // Écouter les changements d'authentification
        supabase.auth.onAuthStateChange((_event, session) => {
            console.log('==> ~ _event:', _event);
            setUser(session?.user ?? null);
        });
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto" />
                    <p className="mt-4 text-gray-600">Chargement...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            {user && (
                <div className="p-4 bg-gray-100  flex justify-between items-center">
                    <p className="text-sm text-gray-700">
                        Connecté en tant que : <strong>{user.email}</strong>
                    </p>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors shadow-md hover:shadow-lg"
                    >
                        <LogOut className="w-4 h-4" />
                        Déconnexion
                    </button>
                </div>
            )}
            {user ? <BookList /> : <LoginForm onSuccess={() => setUser(null)} />}
        </>
    );
}

export default App
