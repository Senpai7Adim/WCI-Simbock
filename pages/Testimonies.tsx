import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, getDocs, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { X, Facebook, Twitter, Link as LinkIcon, Check, Loader2, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

const TestimonyImage = ({ src, alt, className }: { src: string, alt: string, className?: string }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`relative flex items-center justify-center shrink-0 overflow-hidden ${className}`}>
      {!loaded && <Loader2 className="w-1/3 h-1/3 text-nobel-gold animate-spin absolute z-0" />}
      <img
        src={src}
        alt={alt}
        className={`w-full h-full object-cover rounded-full relative z-10 transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        referrerPolicy="no-referrer"
        loading="lazy"
      />
    </div>
  );
};

export const Testimonies: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [testimonies, setTestimonies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTestimony, setSelectedTestimony] = useState<any | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const getTestimonyShareUrl = (testimonyId: string) => `${window.location.origin}/testimonies/${testimonyId}`;

  const handleCopyLink = async (testimonyId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const url = getTestimonyShareUrl(testimonyId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(testimonyId);
      toast.success('Testimony link copied!');
      setTimeout(() => setCopiedId(prev => (prev === testimonyId ? null : prev)), 2000);
    } catch (err) {
      console.error('Failed to copy link', err);
      toast.error('Could not copy link');
    }
  };

  const handleOpenTestimony = (testimony: any) => {
    setSelectedTestimony(testimony);
    if (id !== testimony.id) {
      navigate(`/testimonies/${testimony.id}`);
    }
  };

  const handleCloseModal = () => {
    setSelectedTestimony(null);
    if (id) {
      navigate('/testimonies');
    }
  };

  useEffect(() => {
    const fetchTestimonies = async () => {
      try {
        const q = query(collection(db, 'testimonies'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setTestimonies(data);

        if (id) {
          const matched = data.find(t => t.id === id);
          if (matched) {
            setSelectedTestimony(matched);
          } else {
            const singleSnap = await getDoc(doc(db, 'testimonies', id));
            if (singleSnap.exists()) {
              setSelectedTestimony({ id: singleSnap.id, ...singleSnap.data() });
            } else {
              toast.error('Testimony not found.');
              navigate('/testimonies', { replace: true });
            }
          }
        } else {
          setSelectedTestimony(null);
        }
      } catch (err) {
        console.warn('Could not load testimonies:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonies();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-nobel-gold animate-spin mb-4" />
        <p className="text-stone-500 text-lg">Loading testimonies...</p>
      </div>
    );
  }

  const shareUrl = selectedTestimony ? getTestimonyShareUrl(selectedTestimony.id) : window.location.href;
  const whatsappShareText = selectedTestimony
    ? `✨ *${selectedTestimony.title || 'Testimony'}*${selectedTestimony.name ? ` — ${selectedTestimony.name}` : ''}\n\n"${selectedTestimony.text.substring(0, 160)}${selectedTestimony.text.length > 160 ? '...' : ''}"\n\n🔗 ${shareUrl}`
    : '';

  return (
    <main className="pt-32 pb-24 container mx-auto px-6">
      <Helmet>
        {selectedTestimony ? (
          <>
            <title>{`${selectedTestimony.title || 'Testimony'} by ${selectedTestimony.name || 'a member'} | WCI Simbock`}</title>
            <meta name="description" content={selectedTestimony.text ? `${selectedTestimony.text.substring(0, 150)}...` : "Read this powerful testimony from a member of Winners Chapel International Simbock."} />
            <meta name="keywords" content="testimony, miracle, WCI Simbock, Winners Chapel, faith, healing, breakthrough" />
            <meta property="og:title" content={`${selectedTestimony.title || 'Testimony'} by ${selectedTestimony.name || 'a member'} | WCI Simbock`} />
            <meta property="og:description" content={selectedTestimony.text ? `${selectedTestimony.text.substring(0, 150)}...` : "Read this powerful testimony from a member of Winners Chapel International Simbock."} />
            <link rel="canonical" href={`https://wci-simbock.vercel.app/testimonies/${selectedTestimony.id}`} />
            <meta property="og:url" content={`https://wci-simbock.vercel.app/testimonies/${selectedTestimony.id}`} />
          </>
        ) : (
          <>
            <title>Testimonies & Miracles | WCI Simbock Yaoundé</title>
            <meta name="description" content="Read powerful testimonies and miracles from the members of Winners Chapel International Simbock. See what God is doing in our church." />
            <meta name="keywords" content="testimonies, miracles, church, Winners Chapel, Yaoundé, WCI Simbock, faith" />
            <meta property="og:title" content="Testimonies & Miracles | WCI Simbock Yaoundé" />
            <meta property="og:description" content="Read powerful testimonies and miracles from the members of Winners Chapel International Simbock." />
            <link rel="canonical" href="https://wci-simbock.vercel.app/testimonies" />
            <meta property="og:url" content="https://wci-simbock.vercel.app/testimonies" />
          </>
        )}
      </Helmet>

      <h1 className="font-serif text-5xl mb-6 text-stone-900 text-center">Testimonies</h1>
      <div className="max-w-2xl mx-auto text-center mb-16">
        <p className="text-nobel-gold font-serif text-xl mb-2">Revelation 12:11</p>
        <p className="text-stone-600 italic">"They triumphed over him by the blood of the Lamb and by the word of their testimony..."</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {testimonies.map(testimony => {
          const isCopied = copiedId === testimony.id;
          return (
            <div
              key={testimony.id}
              role="button"
              tabIndex={0}
              className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center text-center cursor-pointer hover:shadow-md transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-nobel-gold focus-visible:ring-offset-2"
              onClick={() => handleOpenTestimony(testimony)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenTestimony(testimony);
                }
              }}
            >
              {testimony.img && (
                <TestimonyImage src={testimony.img} alt={testimony.name || "Testimony"} className="w-24 h-24 rounded-full mb-6 border-2 border-nobel-gold" />
              )}
              {testimony.title && (
                <h3 className="font-serif text-xl font-bold text-stone-900 mb-2">{testimony.title}</h3>
              )}
              <p className="text-stone-700 italic leading-relaxed mb-6 line-clamp-4">
                "{testimony.text}"
              </p>
              <div className="mt-auto w-full flex flex-col items-center">
                {testimony.name && (
                  <span className="font-medium text-stone-800 mb-1">- {testimony.name}</span>
                )}
                <div className="text-xs text-stone-400 uppercase tracking-widest mb-4">
                  {new Date(testimony.createdAt).toLocaleDateString()}
                </div>
                <div className="w-full pt-4 border-t border-stone-100 flex justify-center">
                  <button
                    type="button"
                    onClick={(e) => handleCopyLink(testimony.id, e)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-stone-900 text-xs font-medium transition-colors"
                    title="Copy unique testimony link"
                    aria-label="Copy unique testimony link"
                  >
                    {isCopied ? <Check size={14} className="text-green-600" /> : <Share2 size={14} />}
                    <span>{isCopied ? 'Copied!' : 'Copy Link'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {testimonies.length === 0 && (
        <p className="text-center text-stone-500">No testimonies found.</p>
      )}

      {/* Testimony Details Modal */}
      {selectedTestimony && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={handleCloseModal}>
          <div
            className="bg-white rounded-2xl overflow-hidden shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col relative"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 z-10 p-2 bg-black/5 hover:bg-black/10 text-stone-600 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-600"
              onClick={handleCloseModal}
              aria-label="Close modal"
            >
              <X size={24} aria-hidden="true" />
            </button>

            <div className="overflow-y-auto flex-1 p-8 md:p-12 flex flex-col items-center text-center">
              {selectedTestimony.img && (
                <TestimonyImage
                  src={selectedTestimony.img}
                  alt={selectedTestimony.name || "Testimony"}
                  className="w-32 h-32 rounded-full mb-6 border-4 border-nobel-gold shadow-md"
                />
              )}
              {selectedTestimony.title && (
                <h3 className="font-serif text-2xl font-bold text-stone-900 mb-4">{selectedTestimony.title}</h3>
              )}
              <p className="text-stone-800 text-lg italic leading-relaxed mb-8 whitespace-pre-wrap">
                "{selectedTestimony.text}"
              </p>
              <div className="mt-auto flex flex-col items-center w-full">
                {selectedTestimony.name && (
                  <span className="font-medium text-stone-900 text-lg mb-1">- {selectedTestimony.name}</span>
                )}
                <div className="text-sm text-stone-500 uppercase tracking-widest mb-8">
                  {new Date(selectedTestimony.createdAt).toLocaleDateString()}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-6 border-t border-stone-100 w-full">
                  <span className="text-stone-500 font-medium text-sm uppercase tracking-wider mr-1">Share:</span>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(whatsappShareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-emerald-50 text-emerald-700 rounded-full hover:bg-emerald-600 hover:text-white transition-colors text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                    title="Share on WhatsApp"
                    aria-label="Share on WhatsApp"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-stone-100 text-stone-600 rounded-full hover:bg-blue-600 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    title="Share on Facebook"
                    aria-label="Share on Facebook"
                  >
                    <Facebook size={20} aria-hidden="true" />
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Read this powerful testimony: ${selectedTestimony.title || selectedTestimony.text.substring(0, 50)}...`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-stone-100 text-stone-600 rounded-full hover:bg-sky-500 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                    title="Share on Twitter"
                    aria-label="Share on Twitter"
                  >
                    <Twitter size={20} aria-hidden="true" />
                  </a>
                  <button
                    onClick={() => handleCopyLink(selectedTestimony.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 text-stone-700 rounded-full hover:bg-stone-200 hover:text-stone-900 transition-colors text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
                    title="Copy Link"
                    aria-label="Copy link to clipboard"
                  >
                    {copiedId === selectedTestimony.id ? (
                      <>
                        <Check size={16} className="text-green-600" aria-hidden="true" />
                        <span className="text-green-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <LinkIcon size={16} aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
