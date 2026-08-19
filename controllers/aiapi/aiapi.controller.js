// Helper Object
const { commonQuery } = require('../../helper/helper')
// Status Code
const crypto = require('crypto')
const { default: axios } = require('axios')
const aiConfigModel = require('../../models/aiconfig/aiconfig.model')
const leoProfanity = require('leo-profanity')

// Add additional NSFW words to the dictionary
leoProfanity.add(['garmentless', 'stripped', 'undraped', 'unattired'])

const aiApiControllers = {

  textToImage: async (req, res) => {
    const timestamp = new Date().toISOString()
    const { negativePrompt, imageStyle, imageSize, isHighQuality } = req.body
    let { positivePrompt } = req.body

    if (!positivePrompt) {
      return res.status(400).json({ status: false, message: 'PositivePrompt is required' })
    }
    if (imageStyle === 'sai-anime') {
      positivePrompt = `${positivePrompt},capturing the charm and wonder of a Studio Ghibli film`
    }
    const words = positivePrompt.split(/\s+/)
    for (const word of words) {
      if (leoProfanity.check(word)) {
        console.log('Library Detected')
        return res.status(400).json({
          status: false,
          message: 'Prompt contains Nudity content, which is not allowed.'
        })
      }
    }
    const trimmedPrompt = positivePrompt.trim()

    // Check entire prompt using leoProfanity
    if (leoProfanity.check(trimmedPrompt)) {
      return res.status(400).json({
        status: false,
        message: 'PositivePrompt contains NSFW content detected by word-level check.'
      })
    }

    // Use the original leo-profanity check as an additional layer
    if (leoProfanity.check(positivePrompt)) {
      return res.status(400).json({
        status: false,
        message: 'PositivePrompt contains Nudity content'
      })
    }

    try {
      // Fetch AI Art Config
      const textToImageConfig = await commonQuery(aiConfigModel, 'findOne', { title: 'textToImage' })
      console.log("textToImageConfig", textToImageConfig)
      const textToImagePythonURL = textToImageConfig?.data?.description

      console.log("textToImagePythonURL", textToImagePythonURL)

      if (!textToImagePythonURL) {
        return res.status(400).json({ status: false, message: 'Text To Image API URL Not Found' })
      }
      const imageType = isHighQuality == true ? 'png' : 'jpg'
      const seed = crypto.randomInt(0, 2 ** 48 - 1)
      const payload = {
        input: {
          workflow: {
            3: {
              inputs: {
                seed: seed,
                steps: 8,
                cfg: 3,
                sampler_name: 'dpmpp_sde',
                scheduler: 'karras',
                denoise: 1,
                model: [
                  '4',
                  0
                ],
                positive: [
                  '6',
                  0
                ],
                negative: [
                  '7',
                  0
                ],
                latent_image: [
                  '11',
                  5
                ]
              },
              class_type: 'KSampler',
              _meta: {
                title: 'KSampler'
              }
            },
            4: {
              inputs: {
                ckpt_name: 'dreamshaperXL_v21TurboDPMSDE.safetensors'
              },
              class_type: 'CheckpointLoaderSimple',
              _meta: {
                title: 'Load Checkpoint'
              }
            },
            6: {
              inputs: {
                text: [
                  '10',
                  0
                ],
                clip: [
                  '4',
                  1
                ]
              },
              class_type: 'CLIPTextEncode',
              _meta: {
                title: 'CLIP Text Encode (Prompt)'
              }
            },
            7: {
              inputs: {
                text: [
                  '10',
                  1
                ],
                clip: [
                  '4',
                  1
                ]
              },
              class_type: 'CLIPTextEncode',
              _meta: {
                title: 'CLIP Text Encode (Prompt)'
              }
            },
            8: {
              inputs: {
                samples: [
                  '3',
                  0
                ],
                vae: [
                  '4',
                  2
                ]
              },
              class_type: 'VAEDecode',
              _meta: {
                title: 'VAE Decode'
              }
            },
            10: {
              inputs: {
                text_positive: positivePrompt,
                text_negative: `${negativePrompt},bad quality, blurry, nude,naked` || 'bad quality, blurry, nude, naked',
                style: imageStyle || 'base',
                log_prompt: 'No',
                style_positive: 'base',
                style_negative: true
              },
              class_type: 'SDXLPromptStyler',
              _meta: {
                title: 'SDXL Prompt Styler'
              }
            },
            11: {
              inputs: {
                width: 1024,
                height: 1024,
                aspect_ratio: imageSize || 'SDXL - 3:4 portrait 896x1152',
                swap_dimensions: 'Off',
                upscale_factor: 1,
                prescale_factor: 1,
                batch_size: 1
              },
              class_type: 'CR Aspect Ratio',
              _meta: {
                title: '🔳 CR Aspect Ratio'
              }
            },
            12: {
              inputs: {
                output_type: 'Save',
                filename_prefix: [
                  '15',
                  1
                ],
                prefix_presets: 'None',
                file_format: imageType || 'jpg',
                trigger: false,
                images: [
                  '15',
                  0
                ]
              },
              class_type: 'CR Image Output',
              _meta: {
                title: '💾 CR Image Output'
              }
            },
            15: {
              inputs: {
                threshold: 0.8,
                cuda: true,
                image: [
                  '8',
                  0
                ]
              },
              class_type: 'YetAnotherSafetyChecker',
              _meta: {
                title: 'Intercept NSFW Outputs'
              }
            }
          }
        }
      }
      // API Call for AI Art
      const artApiResponse = await axios.post(textToImagePythonURL, payload, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'MyPhotokyboard',
          Authorization: 'Bearer JLR3BDTEZEF5VJLXQ3CWUD3CWYAMF34NWHE1N0XR'
        }
      })

      // Validate API response
      if (!artApiResponse?.data?.output?.message) {
        console.error('Invalid response structure from AI Art API', { timestamp, responseData: artApiResponse.data })
        return res.status(500).json({ status: false, message: 'Invalid response from TextToImage API' })
      }
      const nsfwScore = artApiResponse?.data?.output?.nsfw_score

      if (nsfwScore > 0.75) {
        return res.status(400).json({
          status: false,
          message: 'Image contains Nudity content, which is not allowed.'
        })
      }

      const fileUrl = artApiResponse.data.output.message
      return res.status(200).json({
        status: true,
        message: 'Art image processed successfully',
        data: { fileUrl, nsfwScore: nsfwScore }
      })
    } catch (error) {
      console.error('Internal Server Error', { error, timestamp })
      return res.status(500).json({ status: false, message: 'Internal Server Error' })
    }
  },
  promptGenerator: async (req, res) => {
    const timestamp = new Date().toISOString()
    const { image, promptText } = req.body

    if (promptText && !promptText === '') {
      const words = promptText?.split(/\s+/)
      for (const word of words) {
        if (leoProfanity?.check(word)) {
          console.log('Library Detected')
          return res.status(400).json({
            status: false,
            message: 'Prompt contains Nudity content, which is not allowed.'
          })
        }
      }
      const trimmedPrompt = promptText?.trim()

      // Check entire prompt using leoProfanity
      if (leoProfanity.check(trimmedPrompt)) {
        return res.status(400).json({
          status: false,
          message: 'promptText contains NSFW content detected by word-level check.'
        })
      }

      // Use the original leo-profanity check as an additional layer
      if (leoProfanity.check(promptText)) {
        return res.status(400).json({
          status: false,
          message: 'promptText contains Nudity content'
        })
      }
    }

    try {
      // Fetch AI Art Config
      const promptGeneratorConfig = await commonQuery(aiConfigModel, 'findOne', { title: 'promptGenerator' })
      const promptGeneratorURL = promptGeneratorConfig?.data?.description
      console.log("promptGeneratorURL", promptGeneratorURL)

      if (!promptGeneratorURL) {
        return res.status(400).json({ status: false, message: 'promptGenerator API URL Not Found' })
      }

      const payload = image ? { image_url: decodeURIComponent(image) } : { text: promptText }
      // API Call for AI Art
      const promptGeneratorResponse = await axios.post(promptGeneratorURL, payload, {
        headers: { 'Content-Type': 'application/json' }
      })
      // Validate API response
      if (!promptGeneratorResponse?.data?.data?.output) {
        console.error('Invalid response structure from promptGenerator API', {
          timestamp: new Date(),
          responseData: JSON.stringify(promptGeneratorResponse.data, null, 2)
        })
        return res.status(500).json({ status: false, message: 'Invalid response from promptGenerator API' })
      }

      const fileUrl = promptGeneratorResponse.data.data.output.message
      return res.status(200).json({
        status: true,
        message: 'promptGenerator processed successfully',
        data: { fileUrl }
      })
    } catch (error) {
      console.error('Internal Server Error', { error, timestamp })
      return res.status(500).json({ status: false, message: 'Internal Server Error' })
    }
  }
}
module.exports = aiApiControllers
