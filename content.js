const portfolioContent = {
  "skills": [
    {
      "title": "AI Image & Video Creation",
      "summary": "Turn sketches and reference images into cinematic shots.",
      "category": "craft",
      "art": "generative-vision.webp",
      "groups": {
        "Image generation": [
          "Concept art",
          "Reference-guided images"
        ],
        "Image editing": [
          "Relighting",
          "Material changes",
          "Selective edits"
        ],
        "Video generation": [
          "Image-to-video",
          "Camera movement",
          "Performance transfer"
        ],
        "Visual consistency": [
          "Character continuity",
          "Style matching"
        ]
      },
      "example": {
        "slug": "directors-pass",
        "title": "Keep the Catch"
      }
    },
    {
      "title": "3D Worlds & Environments",
      "summary": "Build worlds and shape their atmosphere with light and texture.",
      "category": "craft",
      "art": "3d-real-time.webp",
      "groups": {
        "Worldbuilding": [
          "Unreal Engine",
          "USD"
        ],
        "Modeling & effects": [
          "Houdini",
          "Blender",
          "ZBrush"
        ],
        "Materials & lighting": [
          "Substance Suite",
          "Look development"
        ]
      },
      "example": {
        "slug": "world-view",
        "title": "World View"
      }
    },
    {
      "title": "Art Direction & Storytelling",
      "summary": "Plan the framing, color and movement that carry a story across shots.",
      "category": "craft",
      "art": "workflow-orchestration.webp",
      "groups": {
        "Storyboarding": [
          "Script breakdown",
          "Shot planning"
        ],
        "Camera direction": [
          "Composition",
          "Lens choice",
          "Camera moves"
        ],
        "Continuity": [
          "Visual references",
          "Lighting across shots",
          "Take selection"
        ]
      },
      "example": {
        "slug": "intelligent-art-direction",
        "title": "Parade Night"
      }
    },
    {
      "title": "Editing & Post-Production",
      "summary": "Bring picture, color and sound together in the final cut.",
      "category": "craft",
      "art": "video-post.webp",
      "groups": {
        "Editing & color": [
          "DaVinci Resolve",
          "Premiere Pro"
        ],
        "Compositing": [
          "After Effects",
          "Photoshop"
        ],
        "Sound design": [
          "Ableton Live",
          "Dialogue",
          "Music and effects"
        ]
      },
      "example": {
        "slug": "from-concept-to-cinema",
        "title": "The Workshop"
      }
    },
    {
      "title": "AI Creative Tools",
      "summary": "Give artists control over camera angles, lighting and layers in AI images.",
      "category": "tech",
      "art": "data-science.webp",
      "groups": {
        "Camera controls": [
          "Lens choice",
          "Camera position",
          "3D scene navigation"
        ],
        "Image controls": [
          "Layer separation",
          "Selective edits",
          "Relighting"
        ],
        "Reference tools": [
          "Image analysis",
          "Depth estimation",
          "Object selection"
        ]
      }
    },
    {
      "title": "Creative Workflows",
      "summary": "Connect storyboards, AI shots and the final edit in one workspace.",
      "category": "tech",
      "art": "pipeline-backend.webp",
      "groups": {
        "Planning": [
          "Script import",
          "Storyboards",
          "Shared references"
        ],
        "Shot creation": [
          "Starting frames",
          "Image and video generation"
        ],
        "Review & editing": [
          "Take comparison",
          "Version history",
          "Timeline editing"
        ]
      }
    },
    {
      "title": "Platform Architecture",
      "summary": "Connect AI models, keep track of revisions and deliver finished media.",
      "category": "tech",
      "art": "compute-ops.webp",
      "groups": {
        "AI integration": [
          "Runway",
          "fal.ai",
          "World Labs",
          "Local models"
        ],
        "Machine learning": [
          "PyTorch",
          "Diffusers",
          "LoRA",
          "Computer vision"
        ],
        "App development": [
          "Python",
          "Flask",
          "APIs",
          "SQLite"
        ],
        "Cloud & GPUs": [
          "Docker",
          "RunPod",
          "CUDA",
          "Job management"
        ]
      }
    }
  ],
  "lumify": [
    {
      "title": "From script to shot",
      "summary": "Set the camera, shape the light and turn a still into motion.",
      "art": "workflow-orchestration.webp",
      "groups": {
        "Script & references": [
          "Script Import + Saved Project Setup",
          "Reference Library + Role Assignment",
          "Reference Approval + Library Lock"
        ],
        "Image editing": [
          "Image Generation + Guided Editing",
          "Relighting, Material + Time-of-Day",
          "Masks, Segmentation + Layering",
          "Canvas Before / After Review"
        ],
        "Shots & worlds": [
          "Saved Shot + Camera Direction",
          "Shot Video from Approved Inputs",
          "Image-to-3D + World Generation"
        ],
        "Batch planning": [
          "Batch Still Setup + Quote Review",
          "Generation History + Cost Estimates"
        ],
        "Editing & sound": [
          "Retained Takes + Source-Still Tracking",
          "Preview + Explicit Use in Cut",
          "Cut Timing + Saved-Video Export",
          "Speech, Music + Sound Workflows"
        ]
      }
    },
    {
      "title": "Artist review & approval",
      "summary": "Check costs before generating and choose which takes enter the cut.",
      "art": "video-post.webp",
      "groups": {
        "Cost & status": [
          "Review Costs Before Generating",
          "Track Approved Cost Estimates",
          "See Generation + Delivery Status",
          "Catch Unsupported Settings Early"
        ],
        "Visual review": [
          "Reuse Approved Visual References",
          "Inspect Before / After Results",
          "Keep Creative Approval Explicit"
        ],
        "Take selection": [
          "Keep Preview Separate from Selection",
          "Choose What Enters the Cut",
          "Assemble Selected Takes for Review"
        ],
        "History & sources": [
          "Preserve Earlier Stills + Takes",
          "Trace Takes to Their Starting Stills",
          "Protect Saved Project Revisions",
          "Retain Provider + Model Provenance"
        ]
      }
    },
    {
      "title": "Technology behind Lumify",
      "summary": "See which models and tools power image, video and 3D work.",
      "art": "pipeline-backend.webp",
      "groups": {
        "Image generation": [
          "FLUX.3 + FLUX.2 / Kontext",
          "GPT Image 2.6 Flare + Sunburst",
          "Nano Banana 3 / 2.1 + Gemini Image",
          "Seedream 5.5 / 5.0 Flash + Pro",
          "MiniMax H3 Image"
        ],
        "Editing & vision": [
          "Seedream 5.5 Layers + LumiLayers",
          "SAM + Depth Anything",
          "Magnific Image + Video Upscalers"
        ],
        "Video & motion": [
          "Seedance 2.5 + Kling 4.0 / Omni",
          "WAN 3.0 + LTX-2.3 + Veo 3.1",
          "MiniMax H3 Max + HappyHorse 1.1",
          "HappyWan",
          "Hailuo 3.0 + Gemini Omni Flash",
          "Aleph 2.0 + Act-Two"
        ],
        "3D & finishing": [
          "Trellis 2 + Tripo H3.1 (Runway)",
          "Hunyuan3D + Marble",
          "FFmpeg Cut Assembly",
          "Runway Ruby HDR"
        ],
        "Model providers": [
          "Runway + fal.ai + World Labs",
          "Server-Controlled Provider Routing",
          "Deployment Capability Policies"
        ],
        "AI development": [
          "PyTorch + Diffusers + Transformers",
          "AI Toolkit"
        ],
        "Project data & costs": [
          "Python + Flask + SQLite",
          "Durable Jobs + Retained Media",
          "Reviewed Quotes + Credit Controls",
          "Revision + Source-Lineage Records"
        ]
      }
    }
  ],
  "credits": [
    "Trouble",
    "Trolls Holiday Special 2",
    "The Croods 2",
    "How To Train Your Dragon 3: Hidden World",
    "Bilby",
    "Kung Fu Panda 3",
    "Boss Baby",
    "Penguins of Madagascar",
    "Home",
    "The Croods",
    "Puss in Boots",
    "Wallenda",
    "Unstoppable",
    "Prince of Persia",
    "Sorcerer's Apprentice",
    "Verizon Droid: Drop Day",
    "Pirates of the Caribbean 2",
    "Ghost Rider"
  ]
};
