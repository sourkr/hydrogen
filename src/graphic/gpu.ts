export async function getDevice() {
    if (!navigator.gpu) throw new Error("WebGPU not supported in this browser.")

    const adapter = await navigator.gpu.requestAdapter()
    if (!adapter) throw new Error("Cannot find any gpu.")
    
    return adapter.requestDevice()
}