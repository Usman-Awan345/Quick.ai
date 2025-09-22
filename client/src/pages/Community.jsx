import { useUser } from '@clerk/clerk-react'
import React, { useEffect, useState } from 'react'
import { Heart, Download } from 'lucide-react'
import axios from "axios"
import toast from "react-hot-toast"
import { useAuth } from "@clerk/clerk-react"

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const Community = () => {
  const [creations, setCreations] = useState([])
  const { user } = useUser()
  const [loading, setLoading] = useState(false);
  const { getToken } = useAuth();

  // Fetch Creations
  const fetchCreations = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/api/user/get-published-creations', {
        headers: { Authorization: `Bearer ${await getToken()}` }
      })
      if (data.success) {
        setCreations(data.creations)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
    setLoading(false)
  }

  // Toggle Like
  const imageLikeToggle = async (id) => {
    try {
      const { data } = await axios.post('/api/user/toggle-like-creation', { id }, {
        headers: { Authorization: `Bearer ${await getToken()}` }
      })

      if (data.success) {
        toast.success(data.message)
        await fetchCreations()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // ✅ Download Image (blob method)
  const handleDownload = async (url, index) => {
    try {
      const response = await fetch(url)
      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = downloadUrl
      link.download = `community-image-${index + 1}.png`
      link.click()

      window.URL.revokeObjectURL(downloadUrl)
      toast.success("Image downloaded!")
    } catch (error) {
      toast.error("Download failed!")
    }
  }

  useEffect(() => {
    if (user) {
      fetchCreations()
    }
  }, [user])

  return !loading ? (
    <div className='flex-1 h-full flex flex-col gap-4 p-6'>
      <h1 className="text-xl font-semibold">Community Creations</h1>

      <div className='bg-white h-full w-full rounded-xl overflow-y-scroll grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4'>
        {
          creations.map((creation, index) => (
            <div key={creation._id} className='relative group rounded-lg overflow-hidden shadow'>
              {/* Image */}
              <img src={creation.content} alt="community" className='w-full h-64 object-cover' />

              {/* Overlay */}
              <div className='absolute inset-0 flex flex-col justify-between opacity-0 group-hover:opacity-100 bg-gradient-to-b from-transparent to-black/80 p-3 transition text-white'>
                {/* Prompt */}
                <p className='text-sm'>{creation.prompt}</p>

                {/* Actions */}
                <div className='flex justify-between items-center'>
                  {/* Like */}
                  <div
                    className="flex gap-1 items-center cursor-pointer"
                    onClick={() => imageLikeToggle(creation.id)}
                  >
                    <p>{creation.likes.length}</p>
                    <Heart
                      className={`w-5 h-5 transition ${
                        creation.likes.includes(user.id)
                          ? 'fill-red-500 text-red-600'
                          : 'text-white'
                      }`}
                    />
                  </div>

                  {/* ✅ Download */}
                  <button
                    onClick={() => handleDownload(creation.content, index)}
                    className="flex items-center gap-1 bg-[#00AD25] px-2 py-1 rounded text-xs hover:bg-green-600 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Download
                  </button>
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  ) : (
    <div className='flex justify-center items-center h-full'>
      <span className='w-10 h-10 my-1 rounded-full border-4 border-[#00AD25] border-t-transparent animate-spin'></span>
    </div>
  )
}

export default Community
