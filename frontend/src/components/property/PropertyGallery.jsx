import { useState, useCallback } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination, Thumbs } from 'swiper/modules'
import { motion, AnimatePresence } from 'motion/react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../utils/cn'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/thumbs'

const getUrl = (img) => (typeof img === 'string' ? img : img?.url || '')

export default function PropertyGallery({ images = [] }) {
  const [thumbsSwiper, setThumbsSwiper] = useState(null)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const openLightbox = useCallback((index) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }, [])

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false)
  }, [])

  const goToPrev = useCallback((e) => {
    e.stopPropagation()
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
  }, [images.length])

  const goToNext = useCallback((e) => {
    e.stopPropagation()
    setLightboxIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
  }, [images.length])

  if (!images || images.length === 0) {
    return (
      <div className="aspect-[16/9] rounded-xl bg-gray-100 flex items-center justify-center">
        <span className="text-gray-400">No images available</span>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Main Image Swiper */}
      <div className="relative rounded-xl overflow-hidden bg-gray-100">
        <Swiper
          modules={[Navigation, Pagination, Thumbs]}
          navigation
          pagination={{ clickable: true }}
          thumbs={{
            swiper:
              thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
          }}
          loop={images.length > 1}
          className="aspect-[16/9] gallery-main-swiper"
        >
          {images.map((img, index) => (
            <SwiperSlide key={index}>
              <img
                src={getUrl(img)}
                alt={`Property image ${index + 1}`}
                className="h-full w-full object-cover cursor-pointer"
                onClick={() => openLightbox(index)}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Thumbnail Row */}
      {images.length > 1 && (
        <Swiper
          modules={[Thumbs]}
          onSwiper={setThumbsSwiper}
          slidesPerView={Math.min(images.length, 4)}
          spaceBetween={12}
          watchSlidesProgress
          breakpoints={{
            480: { slidesPerView: Math.min(images.length, 5) },
            768: { slidesPerView: Math.min(images.length, 6) },
            1024: { slidesPerView: Math.min(images.length, 8) },
          }}
          className="gallery-thumbs-swiper"
        >
          {images.map((img, index) => (
            <SwiperSlide key={index} className="!h-auto">
              <div
                className={cn(
                  'aspect-[4/3] rounded-lg overflow-hidden cursor-pointer border-2 transition-all duration-200',
                  'border-transparent hover:border-primary-400',
                  '[.swiper-slide-thumb-active_&]:border-primary-600 [.swiper-slide-thumb-active_&]:ring-1 [.swiper-slide-thumb-active_&]:ring-primary-600'
                )}
              >
                <img
                  src={getUrl(img)}
                  alt={`Thumbnail ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      {/* Lightbox Modal with animations */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
            onClick={closeLightbox}
          >
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 z-60 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              aria-label="Close lightbox"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={goToPrev}
                  className="absolute left-4 z-60 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={goToNext}
                  className="absolute right-4 z-60 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            {/* Image with cross-fade */}
            <div
              className="max-w-[90vw] max-h-[85vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={lightboxIndex}
                  src={getUrl(images[lightboxIndex])}
                  alt={`Full view ${lightboxIndex + 1}`}
                  className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                />
              </AnimatePresence>
            </div>

            {/* Counter */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80 text-sm font-medium bg-black/40 px-4 py-1.5 rounded-full">
              {lightboxIndex + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
