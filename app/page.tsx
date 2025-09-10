import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-white mb-8">
          🚀 FinBoard Dashboard
        </h1>
        
        <div className="space-y-4">
          <Link 
            href="/dashboard" 
            className="inline-block bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-green-700 transition-colors"
          >
            Launch Dashboard
          </Link>
          
          <div className="flex gap-4 justify-center">
            <Link 
              href="/test" 
              className="text-gray-400 hover:text-white transition-colors"
            >
              Phase 2 Tests
            </Link>
            
            <Link 
              href="/widget-test" 
              className="text-gray-400 hover:text-white transition-colors"
            >
              Widget Tests
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
