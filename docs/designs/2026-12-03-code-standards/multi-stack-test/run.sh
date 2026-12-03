#!/usr/bin/env bash
# Standards Pack: build the hand-written pack across .NET project types.
# Runs inside mcr.microsoft.com/dotnet/sdk:10.0 with /work mounted.
set -u
W=/work
R=$W/runs
mkdir -p $R
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1
dotnet --version > $R/sdk.txt

props() { # $1 dir, $2 extra property xml
cat > "$1/Directory.Build.props" <<EOF
<Project>
  <Import Project="\$(MSBuildThisFileDirectory)standards/dotnet/Standards.props" />
  $2
</Project>
EOF
}

newcase() { # $1 name -> creates case dir with pack
  local d=$R/$1; rm -rf "$d"; mkdir -p "$d"; cp -r $W/pack/standards "$d/"; echo "$d"
}

build() { # $1 case dir, $2 entry, $3 phase label
  local d=$1 e=$2 p=$3 out=$1/standards/.check-out-$3
  local P="-p:CustomAfterMicrosoftCommonTargets=$d/standards/dotnet/StdCheck.targets -p:CustomAfterMicrosoftCommonCrossTargetingTargets=$d/standards/dotnet/StdCheck.targets"
  ( cd "$d"
    dotnet build "$e" --no-incremental -nologo -clp:NoSummary -p:StdCheckOut=$out $P > "$d/build-$p.log" 2>&1
    echo $? > "$d/build-$p.exit" )
}

refs() { local d=$1 e=$2
  ( cd "$d"; dotnet msbuild "$e" -t:StdListRefs -nologo -p:StdCheckOut=$d/standards/.check-out-refs \
      -p:CustomAfterMicrosoftCommonTargets=$d/standards/dotnet/StdCheck.targets \
      -p:CustomAfterMicrosoftCommonCrossTargetingTargets=$d/standards/dotnet/StdCheck.targets > "$d/refs.log" 2>&1; echo $? > "$d/refs.exit" )
}

canary() { # $1 case dir
  local d=$1 c=$1/standards/.check-out/canary; mkdir -p $c
  cp $d/standards/dotnet/canary/Canary.cs.txt $c/Canary.cs
  sed 's/@@TFM@@/net10.0/' $d/standards/dotnet/canary/Canary.csproj.txt > $c/Canary.csproj
  ( cd "$d"; dotnet build $c/Canary.csproj --no-incremental -nologo -clp:NoSummary -p:StdCheckOut=$d/standards/.check-out/canary-log \
      -p:CustomAfterMicrosoftCommonTargets=$d/standards/dotnet/StdCheck.targets \
      -p:CustomAfterMicrosoftCommonCrossTargetingTargets=$d/standards/dotnet/StdCheck.targets > "$d/build-canary.log" 2>&1; echo $? > "$d/build-canary.exit" )
}

fmt() { local d=$1 e=$2
  ( cd "$d"; dotnet format "$e" -v q > "$d/format.log" 2>&1; echo $? > "$d/format.exit"
    git -C "$d" diff --stat > "$d/format.diff" 2>/dev/null || true )
}

# Standard three-phase run for a single-template stack:
#  a = template as generated, b = after dotnet format, c = b + Violations.cs
std_stack() { # $1 name, $2 template, $3 extra dotnet-new args, $4 extra props xml, $5 project dir name
  local name=$1 t=$2 args=$3 xp=$4 pn=${5:-App}
  local d; d=$(newcase $name); props "$d" "$xp"
  echo "[$name] new $t" >&2
  ( cd "$d"; dotnet new $t -n $pn -o src/$pn $args > new.log 2>&1; echo $? > new.exit
    dotnet new sln -n Case > /dev/null 2>&1; dotnet sln add src/$pn/$pn.csproj > /dev/null 2>&1
    git init -q . && git add -A && git -c user.email=t@t -c user.name=t commit -qm init )
  local e; e=$(cd "$d"; ls Case.sln* | head -1)
  refs "$d" "$e"
  build "$d" "$e" a
  fmt "$d" "$e"
  build "$d" "$e" b
  cp $W/fixtures/Violations.cs "$d/src/$pn/"
  build "$d" "$e" c
  canary "$d"
}

S=${STACKS:-all}
want() { [ "$S" = all ] || [[ ",$S," == *",$1,"* ]]; }

want classlib && std_stack classlib classlib "" ""
want console  && std_stack console console "" ""
want webapi   && std_stack webapi webapi "" ""
want webapi-ctl && std_stack webapi-ctl webapi "--use-controllers" ""
want mvc      && std_stack mvc mvc "" ""
want razor    && std_stack razor webapp "" ""
want blazor   && std_stack blazor blazor "" "" Shop
want worker   && std_stack worker worker "" ""
want grpc     && std_stack grpc grpc "" ""
want winforms && std_stack winforms winforms "" "<PropertyGroup><EnableWindowsTargeting>true</EnableWindowsTargeting></PropertyGroup>"
want wpf      && std_stack wpf wpf "" "<PropertyGroup><EnableWindowsTargeting>true</EnableWindowsTargeting></PropertyGroup>" Shop
want twae     && std_stack twae console "" "<PropertyGroup><TreatWarningsAsErrors>true</TreatWarningsAsErrors><WarningsAsErrors>nullable</WarningsAsErrors><Nullable>enable</Nullable></PropertyGroup>"

# Test projects: async test method without suffix must NOT fire (exemption);
# the same file in a classlib must fire.
for t in xunit mstest nunit; do
  want $t || continue
  d=$(newcase $t); props "$d" ""
  echo "[$t] new" >&2
  ( cd "$d"; dotnet new $t -n Tests -o src/Tests > new.log 2>&1; echo $? > new.exit
    dotnet new classlib -n Lib -o src/Lib >> new.log 2>&1
    cp $W/fixtures/AsyncTest.cs src/Tests/; cp $W/fixtures/AsyncTest.cs src/Lib/
    dotnet new sln -n Case > /dev/null 2>&1; dotnet sln add src/Tests/Tests.csproj src/Lib/Lib.csproj > /dev/null 2>&1 )
  e=$(cd "$d"; ls Case.sln* | head -1)
  build "$d" "$e" a
done

# Library + consumer, violation in the library (E1 c)
if want libconsumer; then
  d=$(newcase libconsumer); props "$d" ""
  echo "[libconsumer] new" >&2
  ( cd "$d"; dotnet new classlib -n Lib -o src/Lib > new.log 2>&1; dotnet new console -n App -o src/App >> new.log 2>&1
    dotnet add src/App/App.csproj reference src/Lib/Lib.csproj >> new.log 2>&1
    dotnet new sln -n Case > /dev/null; dotnet sln add src/Lib/Lib.csproj src/App/App.csproj > /dev/null )
  e=$(cd "$d"; ls Case.sln* | head -1)
  refs "$d" "$e"; fmt "$d" "$e"; cp $W/fixtures/Violations.cs "$d/src/Lib/"; build "$d" "$e" c
fi

# Multi-target library with a TFM-conditioned ProjectReference (E1 k, E3 c)
if want multitarget; then
  d=$(newcase multitarget); props "$d" ""
  echo "[multitarget] new" >&2
  ( cd "$d"; dotnet new classlib -n Lib -o src/Lib > new.log 2>&1; dotnet new classlib -n Extra -o src/Extra >> new.log 2>&1
    sed -i 's#<TargetFramework>net10.0</TargetFramework>#<TargetFrameworks>net10.0;net8.0</TargetFrameworks>#' src/Lib/Lib.csproj
    sed -i 's#</Project>#  <ItemGroup Condition="'"'"'$(TargetFramework)'"'"' == '"'"'net10.0'"'"'"><ProjectReference Include="../Extra/Extra.csproj" /></ItemGroup>\n</Project>#' src/Lib/Lib.csproj
    dotnet new sln -n Case > /dev/null; dotnet sln add src/Lib/Lib.csproj src/Extra/Extra.csproj > /dev/null )
  e=$(cd "$d"; ls Case.sln* | head -1)
  refs "$d" "$e"; fmt "$d" "$e"; build "$d" "$e" b; cp $W/fixtures/Violations.cs "$d/src/Lib/"; build "$d" "$e" c
fi

# Project file at the repo root + canary copy present (E1 l)
if want rootproj; then
  d=$(newcase rootproj); props "$d" ""
  echo "[rootproj] new" >&2
  ( cd "$d"; dotnet new classlib -n Root -o . > new.log 2>&1 )
  canary "$d"   # leaves standards/.check-out/canary/Canary.cs in place
  fmt "$d" Root.csproj; build "$d" Root.csproj b
fi
echo done >&2
