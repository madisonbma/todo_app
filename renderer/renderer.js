const func = async () => {
  try {
    // Consistent naming: using 'versions' directly
    const response = await versions.ping()
    console.warn(response) 
  } catch (error) {
    console.error("Failed to ping main process:", error)
  }
}

// Ensure the DOM is loaded before trying to access elements
window.addEventListener('DOMContentLoaded', () => {
  const information = document.getElementById('info')
  if (information) {
    information.innerText = `This app is using Chrome (v${versions.chrome()}), Node.js (v${versions.node()}), and Electron (v${versions.electron()})`
  }
  
  func()
})