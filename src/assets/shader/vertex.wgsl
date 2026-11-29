struct Camera {
    projection: mat4x4f,
    view: mat4x4f
}

struct Vertex {
    @location(0) position: vec3f,
    @location(1) color: vec3f
}

struct VertOut {
    @builtin(position) position: vec4f,
    @location(0) color: vec3f
}

@group(0) @binding(0)
var<uniform> camera: Camera;

@vertex
fn main(vertex: Vertex) -> VertOut {
    var output: VertOut;

    output.position = camera.projection * camera.view * vec4(vertex.position, 1);
    output.color = vertex.color; 

    return output;
}