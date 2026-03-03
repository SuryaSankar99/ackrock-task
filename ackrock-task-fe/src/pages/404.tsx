import { Home } from "lucide-react";

const Notfound = () => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
            <div className="text-center">
                <h1 className="text-9xl font-extrabold text-blue-600 tracking-widest">
                    404
                </h1>

                <h2 className="mt-8 text-3xl font-bold text-gray-800 md:text-4xl">
                    Lost in space?
                </h2>
                <p className="mt-4 text-gray-600 text-lg">
                    Sorry, we couldn't find the page you're looking for.
                </p>

                <div className="mt-10">
                    <a
                        href="/dashboard"
                        className="inline-flex items-center gap-2 px-6 py-3 text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-200 rounded-lg font-medium shadow-md"
                    >
                        <Home size={20} />
                        Go to Dashboard
                    </a>
                </div>
            </div>
        </div>
    );
}

export default Notfound;