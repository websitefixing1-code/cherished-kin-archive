-- Storage bucket configuration captured 2026-11-21; stored files are not included.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types, avif_autodetection) VALUES ('avatars', 'avatars', TRUE, 2097152, '{image/jpeg,image/png,image/webp}', FALSE)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types, avif_autodetection = EXCLUDED.avif_autodetection;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types, avif_autodetection) VALUES ('banner-images', 'banner-images', TRUE, 5242880, '{image/jpeg,image/jpg,image/png,image/webp}', FALSE)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types, avif_autodetection = EXCLUDED.avif_autodetection;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types, avif_autodetection) VALUES ('notification-images', 'notification-images', TRUE, NULL, NULL, FALSE)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types, avif_autodetection = EXCLUDED.avif_autodetection;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types, avif_autodetection) VALUES ('payment-screenshots', 'payment-screenshots', TRUE, 2097152, '{image/jpeg,image/jpg,image/png,image/webp}', FALSE)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types, avif_autodetection = EXCLUDED.avif_autodetection;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types, avif_autodetection) VALUES ('product-images', 'product-images', TRUE, NULL, NULL, FALSE)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types, avif_autodetection = EXCLUDED.avif_autodetection;
