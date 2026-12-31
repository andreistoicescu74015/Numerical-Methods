% Ruleaza codul MATLAB generat din pseudocod (python/generat/matlab/*.m) pe cazurile din
% python/generat/matlab/cazuri.json si compara cu iesirile interpretorului TypeScript pe aceleasi intrari.
% Pentru fiecare caz functia se cheama de doua ori, cu vectorii dati intai ca o coloana, apoi ca o linie: rezultatele
% trebuie sa fie aceleasi. Pentru fiecare fisier se ruleaza si exemplul din antetul lui, copiat ca text.
%
% Pragul este cel din verifica_export.py: 1e-9. O oprire cu `stop` trebuie sa apara unde o asteapta interpretorul, cu
% mesajul din pseudocod.
%
% Fisierele generate si lista de cazuri le scrie testul tests/matlab.test.ts; rulare de mana, dupa `npm test`:
%     matlab -batch "run('python/verifica_export.m')"
% O pornire a lui MATLAB dureaza cat toate cazurile la un loc, deci toate se ruleaza intr-un singur proces.

folder = fullfile(fileparts(mfilename('fullpath')), 'generat', 'matlab');
addpath(folder);
cazuri = jsondecode(fileread(fullfile(folder, 'cazuri.json')));

functii = unique({cazuri.functie}, 'stable');
greseli = 0;
fprintf('%-26s %7s %7s %10s\n', 'functia', 'cazuri', 'opriri', 'diferenta');
for f = functii
    ale = cazuri(strcmp({cazuri.functie}, f{1}));
    mare = 0;
    probleme = {};
    for c = 1:numel(ale)
        [d, p] = verifica(ale(c));
        mare = max(mare, d);
        probleme = [probleme, strcat(ale(c).descriere, {': '}, p)]; %#ok<AGROW>
    end
    fprintf('%-26s %7d %7d %10.2e\n', f{1}, numel(ale), sum([ale.stop]), mare);
    for p = probleme, fprintf('    RAU %s\n', p{1}); end
    greseli = greseli + numel(probleme);
end
fprintf('%d functii, %d cazuri, %d probleme; MATLAB %s\n', numel(functii), numel(cazuri), greseli, version);
if greseli > 0
    error('verifica_export:probleme', '%d probleme', greseli);
end

% Cea mai mare diferenta fata de iesirile asteptate si lista de probleme ale unui caz.
function [d, probleme] = verifica(caz)
    d = 0;
    probleme = {};
    % un program fara intrari are lista goala
    intrari = {};
    vectori = [];
    if ~isempty(caz.intrari)
        intrari = {caz.intrari.v};
        vectori = strcmp({caz.intrari.tip}, 'vector');
    end
    [iesiri, oprit, mesaj] = cheama(caz, intrari);
    if ~isempty(oprit)
        probleme = {oprit};
        return
    end
    if caz.stop
        % interpretorul pune in fata mesajului numele algoritmului apelat care s-a oprit
        if ~endsWith(caz.mesaj, mesaj), probleme = {['alt mesaj la oprire: ' mesaj]}; end
        return
    end
    [d, probleme] = compara(caz, iesiri, '');

    if any(vectori)
        intrari(vectori) = cellfun(@transpose, intrari(vectori), 'UniformOutput', false);
        [linii, oprit] = cheama(caz, intrari);
        if ~isempty(oprit)
            probleme{end+1} = ['cu vectorii dati ca linii: ' oprit];
        elseif ~isequaln(linii, iesiri)
            probleme{end+1} = 'cu vectorii dati ca linii da alt rezultat';
        end
    end
    if caz.exemplu
        [obtinute, oprit] = ruleazaExemplul(caz);
        if isempty(oprit)
            [~, p] = compara(caz, obtinute, 'exemplul din antet, ');
            probleme = [probleme, p];
        else
            probleme{end+1} = ['exemplul din antet: ' oprit];
        end
    end
end

% Iesirile functiei. `problema` spune ca nu s-a incheiat cum trebuia; o oprire asteptata isi da doar mesajul.
function [iesiri, problema, mesaj] = cheama(caz, intrari)
    iesiri = cell(1, numel(caz.iesiri));
    problema = '';
    mesaj = '';
    try
        [iesiri{:}] = feval(caz.functie, intrari{:});
        if caz.stop, problema = 'trebuia sa se opreasca cu stop'; end
    catch e
        mesaj = e.message;
        if ~caz.stop || ~endsWith(e.identifier, ':stop')
            problema = [e.identifier ' ' strrep(e.message, newline, ' ')];
        end
    end
end

function [d, probleme] = compara(caz, iesiri, unde)
    d = 0;
    probleme = {};
    for k = 1:numel(caz.iesiri)
        a = iesiri{k};
        b = caz.asteptate(k).v;
        nume = [unde caz.iesiri{k}];
        if ~isequal(size(a), size(b)) && ~(isempty(a) && isempty(b))
            probleme{end+1} = sprintf('%s: forma %s in loc de %s', nume, mat2str(size(a)), mat2str(size(b))); %#ok<AGROW>
        elseif ~isempty(a) && ~caz.neunice(k)
            % o iesire care nu este unica poate avea alte valori, la fel de corecte: doar forma ei se compara
            dk = max(abs(double(a(:)) - b(:)));
            if ~(dk <= 1e-9), probleme{end+1} = sprintf('%s: eroare %.2e', nume, dk); end %#ok<AGROW>
            d = max(d, dk);
        end
    end
end

% Liniile exemplului, luate din antetul fisierului ca de cineva care le copiaza, rulate una dupa alta.
function [obtinute, problema] = ruleazaExemplul(caz)
    text = fileread(which(caz.functie));
    linii = regexp(strrep(text, sprintf('\r'), ''), '^%     (.*)$', 'tokens', 'lineanchors', 'dotexceptnewline');
    linii = strjoin(cellfun(@(l) l{1}, linii, 'UniformOutput', false), newline);
    [obtinute, problema] = inSpatiulLui(linii, caz.rezultate);
end

% Numele cu "__" nu se amesteca cu cele ale exemplului.
function [obtinute, problema] = inSpatiulLui(linii__, nume__)
    obtinute = {};
    problema = '';
    try
        tiparit__ = evalc(linii__);
        for k__ = 1:numel(nume__)
            obtinute{k__} = eval(nume__{k__}); %#ok<AGROW>
            if ~contains(tiparit__, [nume__{k__} ' =']), problema = ['nu tipareste ' nume__{k__}]; end
        end
    catch e__
        problema = strrep(e__.message, newline, ' ');
    end
end
