import { NextRequest, NextResponse } from 'next/server';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyANhcLXscz0fhuJ2IEuPkRv724kzaokQUg';

// Use gemini-2.5-flash model
const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_API_VERSION = 'v1beta'; // Try v1beta first, fallback to v1
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/${GEMINI_API_VERSION}/models/${GEMINI_MODEL}:generateContent`;

export async function POST(request: NextRequest) {
  try {
    const { description } = await request.json();

    if (!description || description.trim().length === 0) {
      return NextResponse.json(
        { error: 'Description is required' },
        { status: 400 }
      );
    }

    console.log('=== GEMINI AI REQUEST ===');
    console.log('Description:', description);

    const systemPrompt = `You are a property data extraction assistant. Extract structured property information from the given description and return ONLY a valid JSON object with the following structure. Do not include any markdown, code blocks, or additional text - just the raw JSON.

Required fields:
- title: A concise, attractive property title (string)
- description: A detailed property description based on the input (string)
- address: Street address if mentioned, otherwise "TBD" (string)
- city: City name if mentioned, otherwise "TBD" (string)
- state: State abbreviation (2 letters) if mentioned, otherwise "TBD" (string)
- zipCode: ZIP code if mentioned, otherwise "00000" (string)
- price: Monthly rent price as a number (integer, estimate if not specified)
- bedrooms: Number of bedrooms as a number (integer, estimate if not specified)
- bathrooms: Number of bathrooms as a number (can be decimal like 1.5, estimate if not specified)
- squareFeet: Square footage as a number (integer, estimate if not specified, can be null)
- propertyType: One of: "apartment", "house", "condo", "townhouse", "studio" (string, infer from description)
- yearBuilt: Year built as a number (integer, estimate if not specified, can be null)
- parking: Parking description (string, e.g., "Garage", "Street Parking", "No Parking", can be null)
- petFriendly: Boolean indicating if pets are allowed (boolean, infer from description)
- status: Always "AVAILABLE" (string)

Extract as much information as possible from the description. For missing information, use reasonable defaults or estimates based on the property type and description. Return ONLY the JSON object, no other text.`;

    const userPrompt = `Extract property information from this description:\n\n${description}`;

    console.log('Sending request to Gemini API...');
    console.log('Using model:', GEMINI_MODEL);
    console.log('API version:', GEMINI_API_VERSION);
    console.log('API URL:', GEMINI_API_URL);

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: `${systemPrompt}\n\n${userPrompt}\n\nReturn only the JSON object:`,
            },
          ],
        },
      ],
    };

    console.log('Request body (preview):', JSON.stringify(requestBody).substring(0, 200) + '...');

    const fullUrl = `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`;
    console.log('Full request URL:', fullUrl.replace(GEMINI_API_KEY, 'KEY_HIDDEN'));

    // Try v1beta first, fallback to v1 if needed
    let response: Response | null = null;
    let lastError: any = null;

    for (const version of [GEMINI_API_VERSION, 'v1']) {
      const apiUrl = `https://generativelanguage.googleapis.com/${version}/models/${GEMINI_MODEL}:generateContent`;
      const url = `${apiUrl}?key=${GEMINI_API_KEY}`;
      
      console.log(`Trying ${version}/${GEMINI_MODEL}...`);

      try {
        response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        if (response.ok) {
          console.log(`✅ Success with ${version}/${GEMINI_MODEL}`);
          break;
        } else {
          const errorText = await response.text();
          console.error(`❌ ${version}/${GEMINI_MODEL} failed:`, errorText);
          
          try {
            const errorJson = JSON.parse(errorText);
            lastError = errorJson.error || errorText;
          } catch (e) {
            lastError = errorText;
          }
          
          response = null;
        }
      } catch (fetchError) {
        console.error(`❌ Network error with ${version}/${GEMINI_MODEL}:`, fetchError);
        lastError = fetchError;
        response = null;
      }
    }

    if (!response || !response.ok) {
      const errorMessage = lastError?.message || lastError || 'Gemini API request failed';
      console.error('❌ Gemini API request failed. Error:', errorMessage);
      
      return NextResponse.json(
        { 
          error: `Failed to generate property data: ${errorMessage}. Please try again or fill the form manually.`
        },
        { status: response?.status || 503 }
      );
    }

    const data = await response.json();
    console.log('Gemini API response received');

    // Extract text from Gemini response
    let generatedText = '';
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      generatedText = data.candidates[0].content.parts[0].text;
    }

    if (!generatedText) {
      console.error('No text in Gemini response:', data);
      return NextResponse.json(
        { error: 'No data generated from AI' },
        { status: 500 }
      );
    }

    console.log('Generated text:', generatedText.substring(0, 200) + '...');

    // Clean the response - remove markdown code blocks if present
    let cleanedText = generatedText.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/g, '').replace(/```\n?/g, '');
    }

    // Parse JSON
    let propertyData;
    try {
      propertyData = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Cleaned text:', cleanedText);
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again with a more detailed description.' },
        { status: 500 }
      );
    }

    // Validate and format the data
    const formattedData = {
      title: propertyData.title || 'Property',
      description: propertyData.description || description,
      address: propertyData.address || 'TBD',
      city: propertyData.city || 'TBD',
      state: propertyData.state || 'TBD',
      zipCode: propertyData.zipCode || '00000',
      price: String(propertyData.price || 0),
      bedrooms: String(propertyData.bedrooms || 0),
      bathrooms: String(propertyData.bathrooms || 0),
      squareFeet: propertyData.squareFeet ? String(propertyData.squareFeet) : '',
      propertyType: propertyData.propertyType || 'apartment',
      yearBuilt: propertyData.yearBuilt ? String(propertyData.yearBuilt) : '',
      parking: propertyData.parking || '',
      petFriendly: Boolean(propertyData.petFriendly),
      status: propertyData.status || 'AVAILABLE',
    };

    console.log('✅ Property data generated successfully');
    console.log('Formatted data:', formattedData);

    return NextResponse.json(
      { data: formattedData },
      { status: 200 }
    );
  } catch (error) {
    console.error('❌ Error generating property data:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    return NextResponse.json(
      { error: 'Internal server error while generating property data' },
      { status: 500 }
    );
  }
}

