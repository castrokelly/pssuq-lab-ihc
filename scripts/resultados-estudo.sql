-- Relatório administrativo. Use o UUID no fim da URL /estudos/<uuid>.
\set ON_ERROR_STOP on
\pset pager off
\pset null '—'
\if :{?estudo}
\else
  \prompt 'UUID do estudo: ' estudo
\endif

BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;

SELECT EXISTS (SELECT 1 FROM study WHERE id = :'estudo'::uuid) AS encontrado \gset
\if :encontrado
  \echo 'Estudo e coleta'
  SELECT s.title AS estudo, s.system_name AS sistema, s.system_version AS versao,
         s.status AS estado, i.language AS idioma,
         count(e.id) AS convites,
         count(e.id) FILTER (WHERE e.status = 'TASKS_FINISHED') AS no_questionario_sem_envio,
         count(e.id) FILTER (WHERE e.status = 'SUBMITTED') AS enviadas
  FROM study s
  LEFT JOIN instrument_snapshot i ON i.id = s.snapshot_id
  LEFT JOIN evaluation_session e ON e.study_id = s.id
  WHERE s.id = :'estudo'::uuid
  GROUP BY s.id, i.language;

  \echo 'Escores de 1 a 7. Menor indica percepção mais favorável. Cada participante tem peso igual.'
  WITH escalas(ordem, nome, primeiro, ultimo) AS (
    VALUES (1, 'Geral (resultado final)', 1, 16), (2, 'Utilidade do sistema', 1, 6),
           (3, 'Qualidade da informação', 7, 12), (4, 'Qualidade da interface', 13, 15)
  ), por_pessoa AS (
    SELECT e.id, f.ordem,
           avg(r.value) FILTER (WHERE r.response_state = 'ANSWERED') AS escore,
           count(*) FILTER (WHERE r.response_state = 'ANSWERED') AS numericas,
           count(*) FILTER (WHERE r.response_state = 'NA') AS na,
           count(*) FILTER (WHERE r.response_state = 'MISSING') AS brancos
    FROM evaluation_session e
    JOIN item_response r ON r.session_id = e.id
    JOIN escalas f ON r.item_number BETWEEN f.primeiro AND f.ultimo
    WHERE e.study_id = :'estudo'::uuid AND e.status = 'SUBMITTED'
    GROUP BY e.id, f.ordem
  )
  SELECT f.nome AS escala, count(p.escore) AS n_com_escore,
         round(avg(p.escore), 3) AS media, round(stddev_samp(p.escore), 3) AS dp_amostral,
         coalesce(sum(p.numericas), 0) AS respostas_numericas,
         coalesce(sum(p.na), 0) AS nao_se_aplica, coalesce(sum(p.brancos), 0) AS em_branco,
         CASE WHEN count(p.escore) = 0 THEN 'Sem escore calculável'
              WHEN count(p.escore) = 1 THEN 'Uma pessoa com escore; DP indisponível'
              ELSE 'Média dos escores individuais' END AS leitura
  FROM escalas f LEFT JOIN por_pessoa p ON p.ordem = f.ordem
  GROUP BY f.ordem, f.nome ORDER BY f.ordem;

  \echo 'Interpretação do resultado final'
  \echo 'O escore geral considera os itens 1 a 16. O item 16 também expressa, isoladamente, a satisfação global.'
  \echo 'Critério de aprovação: o protocolo do projeto não define ponto de corte. O resultado é descritivo.'
  \echo 'A média histórica geral de 2,82 publicada pelos autores é uma referência da amostra original. O valor 4 é o centro da escala.'
  \echo 'Fonte: Lewis e Sauro (2021), tabela 4, DOI 10.1002/9781119636113.ch38.'
  SELECT EXISTS (SELECT 1 FROM study s JOIN instrument_snapshot i ON i.id = s.snapshot_id
                 WHERE s.id = :'estudo'::uuid AND i.language = 'pt-BR') AS piloto_br \gset
  \if :piloto_br
    \echo 'Piloto em português brasileiro: a equivalência desta pré-tradução com o original inglês ainda precisa ser demonstrada.'
  \endif

  \echo 'Respostas por item nas sessões enviadas'
  WITH respostas AS (
    SELECT r.* FROM item_response r JOIN evaluation_session e ON e.id = r.session_id
    WHERE e.study_id = :'estudo'::uuid AND e.status = 'SUBMITTED'
  )
  SELECT q.item, count(r.value) AS numericas, round(avg(r.value), 3) AS media,
         count(*) FILTER (WHERE r.response_state = 'NA') AS nao_se_aplica,
         count(*) FILTER (WHERE r.response_state = 'MISSING') AS em_branco,
         count(r.comment) AS comentarios
  FROM generate_series(1, 16) AS q(item) LEFT JOIN respostas r ON r.item_number = q.item
  GROUP BY q.item ORDER BY q.item;

  \echo 'Comentários das sessões enviadas'
  SELECT r.item_number AS item, r.comment AS comentario
  FROM item_response r JOIN evaluation_session e ON e.id = r.session_id
  WHERE e.study_id = :'estudo'::uuid AND e.status = 'SUBMITTED' AND r.comment IS NOT NULL
  ORDER BY r.item_number, e.submitted_at, e.id;
\else
  \echo 'Nenhum estudo encontrado para esse UUID.'
\endif
COMMIT;
