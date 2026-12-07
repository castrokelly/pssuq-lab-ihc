CREATE FUNCTION protect_instrument_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW IS DISTINCT FROM OLD AND (
    OLD.protocol_reviewed_at IS NOT NULL OR EXISTS (
      SELECT 1 FROM study WHERE snapshot_id = OLD.id AND status <> 'DRAFT'
    )
  ) THEN
    RAISE EXCEPTION 'Snapshot revisado ou vinculado a estudo aberto é imutável'
      USING ERRCODE = '23514', CONSTRAINT = 'instrument_snapshot_immutable';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_instrument_snapshot
BEFORE UPDATE ON instrument_snapshot
FOR EACH ROW EXECUTE FUNCTION protect_instrument_snapshot();

CREATE FUNCTION protect_study_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status <> 'DRAFT' AND (NEW.status = 'DRAFT' OR NEW.snapshot_id IS DISTINCT FROM OLD.snapshot_id) THEN
    RAISE EXCEPTION 'Estudo aberto preserva o snapshot e não retorna a rascunho'
      USING ERRCODE = '23514', CONSTRAINT = 'study_snapshot_immutable';
  END IF;
  IF OLD.status <> 'DRAFT' AND
    ROW(NEW.id, NEW.owner_id, NEW.title, NEW.objective, NEW.system_name, NEW.system_version, NEW.tasks,
        NEW.participation_notice, NEW.created_at, NEW.opened_at) IS DISTINCT FROM
    ROW(OLD.id, OLD.owner_id, OLD.title, OLD.objective, OLD.system_name, OLD.system_version, OLD.tasks,
        OLD.participation_notice, OLD.created_at, OLD.opened_at) THEN
    RAISE EXCEPTION 'O protocolo e a titularidade de um estudo aberto são imutáveis'
      USING ERRCODE = '23514', CONSTRAINT = 'study_protocol_immutable';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_study_snapshot
BEFORE UPDATE ON study
FOR EACH ROW EXECUTE FUNCTION protect_study_snapshot();
