-- Migration 008 : nom facultatif d'un QR code.
--
-- NULL = pas de nom : l'interface affiche alors le contenu, comme avant.
-- Ajout de colonne sans valeur par défaut : aucune ligne existante réécrite.

ALTER TABLE qrcodes ADD COLUMN nom TEXT;
