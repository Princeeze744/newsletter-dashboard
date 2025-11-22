import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, Newspaper, Send, Settings, Plus, Trash2, RefreshCw } from 'lucide-react';
import './App.css';

const API_BASE = 'http://localhost:8000';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [feeds, setFeeds] = useState([]);
  const [newsletters, setNewsletters] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Load clients
  const loadClients = async () => {
    try {
      const response = await axios.get(`${API_BASE}/clients/`);
      setClients(response.data);
      if (response.data.length > 0 && !selectedClient) {
        setSelectedClient(response.data[0]);
      }
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  };

  // Load feeds for selected client
  const loadFeeds = async (clientId) => {
    try {
      const response = await axios.get(`${API_BASE}/clients/${clientId}/feeds`);
      setFeeds(response.data);
    } catch (error) {
      console.error('Error loading feeds:', error);
    }
  };

  // Load newsletters
  const loadNewsletters = async (clientId) => {
    try {
      const response = await axios.get(`${API_BASE}/newsletters/client/${clientId}`);
      setNewsletters(response.data);
    } catch (error) {
      console.error('Error loading newsletters:', error);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    if (selectedClient) {
      loadFeeds(selectedClient.id);
      loadNewsletters(selectedClient.id);
    }
  }, [selectedClient]);

  // Create new client
  const handleCreateClient = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      await axios.post(`${API_BASE}/clients/`, {
        name: formData.get('name'),
        email: formData.get('email'),
        company: formData.get('company')
      });
      showNotification('Client created successfully!');
      loadClients();
      e.target.reset();
    } catch (error) {
      showNotification('Error creating client', 'error');
    }
  };

  // Add RSS feed
  const handleAddFeed = async (e) => {
    e.preventDefault();
    if (!selectedClient) return;
    const formData = new FormData(e.target);
    try {
      await axios.post(`${API_BASE}/clients/${selectedClient.id}/feeds`, {
        url: formData.get('url'),
        name: formData.get('name'),
        category: formData.get('category')
      });
      showNotification('Feed added successfully!');
      loadFeeds(selectedClient.id);
      e.target.reset();
    } catch (error) {
      showNotification('Error adding feed', 'error');
    }
  };

  // Delete RSS feed
  const handleDeleteFeed = async (feedId) => {
    if (!selectedClient) return;
    if (!window.confirm('Are you sure you want to delete this feed?')) return;
    try {
      await axios.delete(`${API_BASE}/clients/${selectedClient.id}/feeds/${feedId}`);
      showNotification('Feed deleted successfully!');
      loadFeeds(selectedClient.id);
    } catch (error) {
      showNotification('Error deleting feed', 'error');
    }
  };

  // Scrape feeds
  const handleScrape = async () => {
    if (!selectedClient) return;
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/newsletters/scrape`, {
        client_id: selectedClient.id,
        feed_ids: null
      });
      showNotification('Articles scraped successfully!');
    } catch (error) {
      showNotification('Error scraping feeds: ' + (error.response?.data?.detail || error.message), 'error');
    }
    setLoading(false);
  };

  // Generate newsletter
  const handleGenerate = async () => {
    if (!selectedClient) return;
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/newsletters/generate`, {
        client_id: selectedClient.id,
        tone: 'professional',
        ai_provider: 'claude',
        num_variations: 2
      });
      showNotification('Newsletter generated successfully!');
      loadNewsletters(selectedClient.id);
    } catch (error) {
      const errorMsg = error.response?.data?.detail || error.response?.data?.message || error.message;
      showNotification('Error generating newsletter: ' + errorMsg, 'error');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Newspaper size={32} />
              <div>
                <h1 className="text-2xl font-bold">Newsletter AI Generator</h1>
                <p className="text-blue-100 text-sm">AI-Powered Content Creation</p>
              </div>
            </div>
            {selectedClient && (
              <div className="bg-white/20 px-4 py-2 rounded-lg">
                <p className="text-sm">Current Client</p>
                <p className="font-semibold">{selectedClient.name}</p>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow">
        <div className="container mx-auto px-6">
          <div className="flex space-x-8">
            {['dashboard', 'feeds', 'newsletters', 'settings'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-gray-500 text-sm font-medium">Total Clients</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">{clients.length}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-gray-500 text-sm font-medium">RSS Feeds</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">{feeds.length}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-gray-500 text-sm font-medium">Newsletters</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">{newsletters.length}</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={handleScrape}
                  disabled={loading || !selectedClient}
                  className="flex items-center justify-center space-x-2 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 transition"
                >
                  <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                  <span>Scrape Articles</span>
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={loading || !selectedClient}
                  className="flex items-center justify-center space-x-2 bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 disabled:bg-gray-300 transition"
                >
                  <Sparkles size={20} />
                  <span>Generate Newsletter</span>
                </button>
              </div>
            </div>

            {/* Recent Newsletters */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Recent Newsletters</h2>
              {newsletters.length === 0 ? (
                <p className="text-gray-500">No newsletters yet. Generate your first one!</p>
              ) : (
                <div className="space-y-3">
                  {newsletters.slice(0, 5).map(newsletter => (
                    <div key={newsletter.id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <h3 className="font-semibold">{newsletter.subject}</h3>
                      <p className="text-sm text-gray-500">
                        {new Date(newsletter.created_at).toLocaleDateString()} • {newsletter.status}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Feeds Tab */}
        {activeTab === 'feeds' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Add RSS Feed</h2>
              <form onSubmit={handleAddFeed} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Feed URL</label>
                  <input
                    type="url"
                    name="url"
                    required
                    placeholder="https://techcrunch.com/feed/"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="TechCrunch"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    name="category"
                    placeholder="tech"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!selectedClient}
                  className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-300"
                >
                  <Plus size={16} className="inline mr-2" />
                  Add Feed
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Active Feeds ({feeds.length})</h2>
              {feeds.length === 0 ? (
                <p className="text-gray-500">No feeds added yet. Add your first feed!</p>
              ) : (
                <div className="space-y-3">
                  {feeds.map(feed => (
                    <div key={feed.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold">{feed.name}</h3>
                        <p className="text-sm text-gray-500">{feed.url}</p>
                        {feed.category && (
                          <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            {feed.category}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className={`w-2 h-2 rounded-full ${feed.is_active ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                        <button
                          onClick={() => handleDeleteFeed(feed.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Newsletters Tab */}
        {activeTab === 'newsletters' && (
          <div className="space-y-6">
            {newsletters.length === 0 ? (
              <div className="bg-white p-12 rounded-lg shadow text-center">
                <Sparkles size={64} className="mx-auto text-gray-300 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">No Newsletters Yet</h2>
                <p className="text-gray-500 mb-6">Generate your first AI-powered newsletter!</p>
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="bg-purple-500 text-white px-8 py-3 rounded-lg hover:bg-purple-600 disabled:bg-gray-300"
                >
                  Generate Newsletter
                </button>
              </div>
            ) : (
              newsletters.map(newsletter => (
                <div key={newsletter.id} className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold">{newsletter.subject}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Created: {new Date(newsletter.created_at).toLocaleString()} • Status: {newsletter.status}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      newsletter.status === 'sent' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {newsletter.status}
                    </span>
                  </div>
                  <div className="border-t pt-4">
                    <div 
                      className="prose max-w-none"
                      dangerouslySetInnerHTML={{ __html: newsletter.content_html.substring(0, 500) + '...' }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Create New Client</h2>
              <form onSubmit={handleCreateClient} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                  <input
                    type="text"
                    name="company"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                >
                  Create Client
                </button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Select Client</h2>
              <div className="space-y-2">
                {clients.map(client => (
                  <button
                    key={client.id}
                    onClick={() => setSelectedClient(client)}
                    className={`w-full text-left p-4 rounded-lg border transition ${
                      selectedClient?.id === client.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <h3 className="font-semibold">{client.name}</h3>
                    <p className="text-sm text-gray-500">{client.email}</p>
                    {client.company && <p className="text-xs text-gray-400 mt-1">{client.company}</p>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;