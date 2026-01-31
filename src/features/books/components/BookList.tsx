import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Tables } from "../../../utils/database.types";
import supabase from "../../../utils/supabase";

type Book = Tables<'books'>;

export default function BookList() {
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBooksAndSubscribe = async () => {
            // Charger les livres initiaux
            const { data, error } = await supabase.from('books').select('*').order('created_at', { ascending: false });

            if (error) {
                console.error('Erreur chargement livres:', error);
            } else {
                setBooks(data || []);
            }
            setLoading(false);

            // S'abonner aux changements en temps réel
            const channel = supabase
                .channel('books_channel')
                .on('postgres_changes', {
                    event: '*',
                    schema: 'public',
                    table: 'books'
                }, (payload) => {

                    if (payload.eventType === 'INSERT') {
                        // Ajouter le nouveau livre au début de la liste
                        setBooks(currentBooks => [payload.new as Book, ...currentBooks]);
                    }

                    if (payload.eventType === 'UPDATE') {
                        // Mettre à jour le livre modifié
                        setBooks(currentBooks =>
                            currentBooks.map(book =>
                                book.id === (payload.new as Book).id ? (payload.new as Book) : book
                            )
                        );
                    }

                    if (payload.eventType === 'DELETE') {
                        // Supprimer le livre de la liste
                        setBooks(currentBooks =>
                            currentBooks.filter(book => book.id !== (payload.old as Book).id)
                        );
                    }
                })
                .subscribe();

            // Cleanup: se désabonner au démontage
            return () => {
                supabase.removeChannel(channel);
            };
        };

        fetchBooksAndSubscribe();
    }, []);

    const addTestBook = async () => {
        const randomTitle = `Livre ${Math.floor(Math.random() * 1000)}`;
        const { error } = await supabase.from('books').insert({
            title: randomTitle,
            description: `Description de ${randomTitle}`
            // image_url sera automatiquement défini par le trigger
        });

        if (error) {
            console.error('Erreur ajout livre:', error);
        }
    };

    const deleteBook = async (bookId: string) => {
        const { error } = await supabase.from('books').delete().eq('id', bookId);

        if (error) {
            console.error('Erreur suppression livre:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Ma bibliothèque</h1>
                    <div className="flex gap-3">
                        <button
                            onClick={addTestBook}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-md hover:shadow-lg"
                        >
                            <Plus className="w-4 h-4" />
                            Ajouter un livre
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">
                        Chargement des livres...
                    </div>
                ) : books.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">
                        Aucun livre dans votre bibliothèque. Cliquez sur "Ajouter un livre" pour commencer.
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {books.map((book) => (
                            <div key={book.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
                                <div className="flex items-start gap-4">
                                    {book.image_url && (
                                        <img
                                            src={book.image_url}
                                            alt={book.title}
                                            className="w-24 h-36 object-cover rounded-md shrink-0 shadow-sm"
                                        />
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{book.title}</h3>
                                        {book.description && (
                                            <p className="text-gray-600 mb-3">{book.description}</p>
                                        )}
                                        <p className="text-xs text-gray-400">
                                            Ajouté le {new Date(book.created_at).toLocaleDateString('fr-FR')}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => deleteBook(book.id)}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                                        title="Supprimer ce livre"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
