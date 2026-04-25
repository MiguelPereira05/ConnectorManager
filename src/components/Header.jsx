import { BsDiagram3Fill } from "react-icons/bs";
import { PiSignIn } from "react-icons/pi";
import { PiSignOut } from "react-icons/pi";

export default function Header({ isLoggedIn, onAuthClick }) {
    return (
        <header className="bg-gradient-to-r  text-stone-950">
            
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center mb-2">
                <BsDiagram3Fill className="inline-block mr-2 text-4xl text-blue-800" />
                    <div className="flex justify-between w-full items-center">
                <h1 className="text-4xl font-bold mb-2">Connector Catalog</h1>
                <button onClick={onAuthClick} className="flex items-center hover:opacity-75 transition">
                    {isLoggedIn ? (
                        <>
                            <PiSignOut className="mt-1 mr-1" />
                            Sign out
                        </>
                    ) : (
                        <>
                            <PiSignIn className="mt-1 mr-1" />
                            Admin Login
                        </>
                    )}
                </button>
                    </div>
                </div>
                <p className="text-stone-950 text-lg">Browse and explore our collection</p>
            </div>
        </header>
    )
}