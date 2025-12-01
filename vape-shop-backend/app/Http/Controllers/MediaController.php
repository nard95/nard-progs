<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\MediaFile;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    public function upload(Request $request, Product $product)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120', // 5MB max
        ]);

        $file = $request->file('image');
        $filename = Str::random(40) . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs('products', $filename, 'public');

        // If this is the first image, make it primary
        $isPrimary = $product->mediaFiles()->count() === 0;

        $media = MediaFile::create([
            'product_id' => $product->id,
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'file_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'is_primary' => $isPrimary,
        ]);

        ActivityLog::log('media_uploaded', "Uploaded image for product: {$product->name}", $media);

        return response()->json($media, 201);
    }

    public function destroy(MediaFile $media)
    {
        $productName = $media->product->name;
        $wasPrimary = $media->is_primary;
        $productId = $media->product_id;

        $media->delete();

        // If deleted image was primary, set another as primary
        if ($wasPrimary) {
            $nextMedia = MediaFile::where('product_id', $productId)->first();
            if ($nextMedia) {
                $nextMedia->update(['is_primary' => true]);
            }
        }

        ActivityLog::log('media_deleted', "Deleted image for product: {$productName}");

        return response()->json(['message' => 'Image deleted successfully']);
    }

    public function setPrimary(MediaFile $media)
    {
        // Remove primary from all other images of this product
        MediaFile::where('product_id', $media->product_id)
                 ->where('id', '!=', $media->id)
                 ->update(['is_primary' => false]);

        $media->update(['is_primary' => true]);

        ActivityLog::log('media_primary_set', "Set primary image for product: {$media->product->name}");

        return response()->json($media);
    }
}