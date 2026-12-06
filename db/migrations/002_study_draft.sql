ALTER TABLE study
  ALTER COLUMN snapshot_id DROP NOT NULL,
  ADD CONSTRAINT study_snapshot_after_draft
    CHECK (status = 'DRAFT' OR snapshot_id IS NOT NULL);
