ALTER TABLE study
  ADD COLUMN system_url text,
  ADD CONSTRAINT study_system_url_http CHECK (system_url ~ '^https?://[^/[:space:]]' AND system_url !~ '[[:space:][:cntrl:]]');

CREATE OR REPLACE FUNCTION protect_study_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status <> 'DRAFT' AND (NEW.status = 'DRAFT' OR NEW.snapshot_id IS DISTINCT FROM OLD.snapshot_id) THEN
    RAISE EXCEPTION 'Estudo aberto preserva o snapshot e não retorna a rascunho'
      USING ERRCODE = '23514', CONSTRAINT = 'study_snapshot_immutable';
  END IF;
  IF OLD.status <> 'DRAFT' AND
    ROW(NEW.id, NEW.owner_id, NEW.title, NEW.objective, NEW.system_name, NEW.system_version, NEW.system_url, NEW.tasks,
        NEW.participation_notice, NEW.created_at, NEW.opened_at) IS DISTINCT FROM
    ROW(OLD.id, OLD.owner_id, OLD.title, OLD.objective, OLD.system_name, OLD.system_version, OLD.system_url, OLD.tasks,
        OLD.participation_notice, OLD.created_at, OLD.opened_at) THEN
    RAISE EXCEPTION 'O protocolo e a titularidade de um estudo aberto são imutáveis'
      USING ERRCODE = '23514', CONSTRAINT = 'study_protocol_immutable';
  END IF;
  RETURN NEW;
END;
$$;
