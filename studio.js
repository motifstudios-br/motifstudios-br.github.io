const motion = matchMedia('(prefers-reduced-motion: reduce)')
if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const item of entries) if (item.isIntersecting) {
      item.target.classList.add('arrive')
      observer.unobserve(item.target)
    }
  })
  document.querySelectorAll('.product,.split,.band .wrap,.foot').forEach(el=>observer.observe(el))
}

