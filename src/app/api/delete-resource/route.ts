import { v2 as cloudinary } from 'cloudinary';
import { NextResponse } from 'next/server';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function POST(request: Request) {
  const body = await request.json();
  const { publicIds } = body;

  if (!publicIds || !Array.isArray(publicIds) || publicIds.length === 0) {
    return NextResponse.json({ error: 'Nenhum ID público fornecido para exclusão.' }, { status: 400 });
  }

  try {
    // 'image' is the default, for videos or other types, you might need to specify resource_type
    // We assume all are images for now, but this could be extended.
    const result = await cloudinary.api.delete_resources(publicIds, { resource_type: 'image' });
    
    const deleted = result.deleted;
    const errors = Object.entries(result.deleted_counts).filter(([key, val]) => key.endsWith('_error')).some(([key, val]) => val.count > 0);
    
    if (errors) {
        console.warn("Alguns recursos não puderam ser excluídos:", result);
    }
    
    return NextResponse.json({ message: 'Recursos processados para exclusão.', result });

  } catch (error) {
    console.error('Erro ao excluir recursos do Cloudinary:', error);
    const err = error as Error;
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
