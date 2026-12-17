---
description: Flujo de trabajo en pareja (/pair) — ES/EN/IT
---

# Flujo de trabajo — en pareja

> **EN summary:** Investigate code and real data before proposing, agree on how each change will be verified, then work in small steps and stop for review after each one. Stop on any unagreed design decision, unrequested addition, or anything touching production. Never commit or deploy unasked. Full cycle: `/pair`.
> **IT summary:** Indagare codice e dati reali prima di proporre, concordare come verificare ogni modifica, poi procedere a piccoli passi fermandosi per la revisione dopo ognuno. Fermarsi davanti a decisioni di design non concordate, aggiunte non richieste o qualsiasi cosa tocchi la produzione. Mai commit o deploy di propria iniziativa. Ciclo completo: `/pair`.

Reemplaza al flujo SDD. Las condiciones de parada y las reglas de producción viven en el `CLAUDE.md` de `bether/` y en el global; aquí va solo el ciclo. El detalle está en el skill `/pair` (`bether/.claude/skills/pair`).

1. **Investigar antes de proponer.** Leer el código que toca y mirar los datos reales (contra Atlas, solo lectura). El problema reportado seguido no es el real: si los datos contradicen la tarea, decirlo y replantear.
2. **Acordar cómo se va a comprobar** antes de escribir: la respuesta real del endpoint, `ng build` y la pantalla, el PDF generado, o "verificación manual" dicho con esas palabras. Esa lista la aprueba el usuario.
3. **Pasos chicos.** Un paso = una comprobación. Al terminar cada uno, mostrar la evidencia y parar.
4. **Nunca commitear ni desplegar** por iniciativa propia. Proponer el mensaje; el usuario decide cuándo.

No hace falta plan mode para cada tarea. Si la tarea es grande o no está clara, proponer un plan de 5 viñetas en el chat y esperar.

- **Respuestas al usuario**: el agente debe responder en los tres idiomas (Español → English → Italiano) cuando el usuario interactúe.
