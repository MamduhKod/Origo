#!/bin/sh
# Serve one immutable game file on loopback. Ollama runs separately.
set -eu
cd "$(dirname "$0")"
game="ORIGO.app/Contents/Resources/ORIGO.html"
if [ ! -f "$game" ]; then game="../ORIGO.html"; fi
if [ ! -f "$game" ]; then
  echo 'Lägg ORIGO-LLM.command bredvid ORIGO.app och försök igen.'
  exit 1
fi
echo 'ORIGO • Lokal dialog'
echo 'I spelet väljer du Meny → Lokal språkmodell → Hitta lokala modeller.'
echo 'Spara i samma webbläsare. Avsluta servern med Ctrl+C.'
if [ "$(uname -s)" = Darwin ]; then
  if ! curl --noproxy '*' -fsS --max-time 2 http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
    open -a Ollama 2>/dev/null || echo 'Installera Ollama från https://ollama.com/download/mac och starta appen.'
  fi
  cli="$(command -v ollama || true)"
  if [ -z "$cli" ]; then cli=/Applications/Ollama.app/Contents/Resources/ollama; fi
  if [ -x "$cli" ]; then
    export OLLAMA_HOST=127.0.0.1:11434
    n=0
    until "$cli" list >/dev/null 2>&1 || [ "$n" -ge 10 ]; do sleep 1; n=$((n+1)); done
    if "$cli" list >/dev/null 2>&1 && ! "$cli" show qwen3:0.6b >/dev/null 2>&1; then
      printf 'Hämta qwen3:0.6b från Ollama? [j/N] '
      read -r reply || reply=n
      case "$reply" in
        j|J|ja|y|Y) "$cli" pull qwen3:0.6b || echo 'Kunde inte hämta modellen. Spelets lokala regler fungerar ändå.' ;;
      esac
    fi
  fi
fi
exec /usr/bin/perl - "$game" <<'PERL'
use strict;
use warnings;
use IO::Socket::INET;
my $address = '127.0.0.1:47839';
my $server=IO::Socket::INET->new(LocalAddr=>'127.0.0.1',LocalPort=>47839,Proto=>'tcp',Listen=>10,ReuseAddr=>1)
    or die "Port 47839 upptagen. Kontrollera om ORIGO redan körs.\n";
open(my $file,'<:raw',$ARGV[0]) or die $!;
my $html=do { local $/; <$file> };
close $file;
$|=1;
print "http://$address/\n";
system('/usr/bin/open',"http://$address/") if $^O eq 'darwin';
$SIG{PIPE}='IGNORE';
$SIG{ALRM}=sub { die "timeout" };
while(my $client=$server->accept()){
    eval {
        alarm 4;
        my $request='';
        while(length($request)<16384 && $request !~ /\r\n\r\n/){
            my $n=sysread($client,my $chunk,2048);
            last unless $n;
            $request.=$chunk;
        }
        my $ok=$request =~ m{^GET / HTTP/1\.[01]\r\n} && $request =~ /\r\nHost: \Q$address\E\r\n/i;
        my ($status,$body)=$ok?('200 OK',$html):('404 Not Found','');
        print $client "HTTP/1.1 $status\r\nConnection: close\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nContent-Length: ",length($body),"\r\n\r\n",$body;
    };
    alarm 0;
    close $client;
}
PERL
