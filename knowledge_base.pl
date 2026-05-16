% ============================================================
%  BASE DE CONOCIMIENTO  -  Gestion de contratos y penalizaciones
% ============================================================
%  Paradigma: PROGRAMACION LOGICA (declarativa)
%
%  Este archivo describe QUE relaciones son verdaderas, no COMO
%  calcularlas. El motor de inferencia (Tau Prolog) se encarga de
%  derivar nuevas conclusiones a partir de los hechos y reglas.
%
%  Estructura:
%    1. HECHOS  -> afirmaciones basicas e incondicionales.
%    2. REGLAS  -> relaciones condicionales (Cabeza :- Cuerpo).
% ============================================================


% ------------------------------------------------------------
%  1. HECHOS
% ------------------------------------------------------------

% contrato(IdContrato).
contrato(contract1).
contrato(contract2).
contrato(contract3).
contrato(contract4).

% cliente(IdContrato, NombreCliente).
cliente(contract1, acme).
cliente(contract2, globex).
cliente(contract3, initech).
cliente(contract4, umbrella).

% plazo_dias(IdContrato, DiasAcordados).
plazo_dias(contract1, 30).
plazo_dias(contract2, 60).
plazo_dias(contract3, 45).
plazo_dias(contract4, 15).

% dias_transcurridos(IdContrato, DiasReales).
dias_transcurridos(contract1, 45).
dias_transcurridos(contract2, 20).
dias_transcurridos(contract3, 50).
dias_transcurridos(contract4, 10).

% pago_recibido(IdContrato).  -> solo se afirma si el pago llego.
pago_recibido(contract2).
pago_recibido(contract4).

% monto(IdContrato, Cantidad).
monto(contract1, 10000).
monto(contract2, 25000).
monto(contract3, 8000).
monto(contract4, 5000).

% tasa_penalizacion(PorcentajeDiario).  -> hecho global del sistema.
tasa_penalizacion(0.02).


% ------------------------------------------------------------
%  2. REGLAS
% ------------------------------------------------------------

% Un contrato esta VENCIDO si los dias transcurridos superan el plazo.
vencido(C) :-
    plazo_dias(C, Plazo),
    dias_transcurridos(C, Transcurridos),
    Transcurridos > Plazo.

% Dias de atraso de un contrato vencido.
dias_atraso(C, Atraso) :-
    vencido(C),
    plazo_dias(C, Plazo),
    dias_transcurridos(C, Transcurridos),
    Atraso is Transcurridos - Plazo.

% Aplica penalizacion si el contrato esta vencido Y no se recibio el pago.
% (\+ es la negacion por falla: "no se puede probar que el pago llego").
penalty_applicable(C) :-
    vencido(C),
    \+ pago_recibido(C).

% Monto de la penalizacion = monto * tasa diaria * dias de atraso.
monto_penalizacion(C, Penalizacion) :-
    penalty_applicable(C),
    monto(C, Monto),
    tasa_penalizacion(Tasa),
    dias_atraso(C, Atraso),
    Penalizacion is Monto * Tasa * Atraso.

% Un contrato esta EN REGLA si no le aplica ninguna penalizacion.
en_regla(C) :-
    contrato(C),
    \+ penalty_applicable(C).

% Un cliente es MOROSO si tiene al menos un contrato con penalizacion.
cliente_moroso(Nombre) :-
    cliente(C, Nombre),
    penalty_applicable(C).

% Un contrato es de RIESGO ALTO si su penalizacion supera las 500 unidades.
riesgo_alto(C) :-
    monto_penalizacion(C, Penalizacion),
    Penalizacion > 500.
