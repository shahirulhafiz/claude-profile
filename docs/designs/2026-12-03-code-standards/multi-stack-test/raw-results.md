# Standards Pack: multi-stack run

SDK: 10.0.404

| Case | new | template build (a) | dotnet format | after format (b) | violations (c) | missing mapped codes in (c) | canary |
|---|---|---|---|---|---|---|---|
| blazor | 0 | exit 1: IDE0008x2 | 0 | exit 1: IDE0008x2 | exit 1: IDE0005x1, IDE0007x1, IDE0008x3, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| classlib | 0 | exit 0: none | 0 | exit 0: none | exit 1: IDE0005x1, IDE0007x1, IDE0008x1, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| console | 0 | exit 0: none | 0 | exit 0: none | exit 1: IDE0005x1, IDE0007x1, IDE0008x1, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| grpc | 0 | exit 1: IDE0008x2 | 0 | exit 1: IDE0008x2 | exit 1: IDE0005x1, IDE0007x1, IDE0008x3, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| libconsumer | - | - | 0 | - | exit 1: IDE0005x1, IDE0007x1, IDE0008x1, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | - |
| mstest | 0 | exit 1: IDE1006x1 | - | - | - | - | - |
| multitarget | - | - | 0 | exit 0: none | exit 1: IDE0005x2, IDE0007x2, IDE0008x2, IDE0011x2, IDE0040x2, IDE0055x2, IDE0161x2, IDE1006x12 | none | - |
| mvc | 0 | exit 1: IDE0008x2 | 0 | exit 1: IDE0008x2 | exit 1: IDE0005x1, IDE0007x1, IDE0008x3, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| nunit | 0 | exit 1: IDE1006x1 | - | - | - | - | - |
| razor | 0 | exit 1: IDE0005x2, IDE0008x2 | 0 | exit 1: IDE0008x2 | exit 1: IDE0005x1, IDE0007x1, IDE0008x3, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| rootproj | - | - | 0 | exit 0: none | - | - | exit 1; missing none; CS none |
| twae | 0 | exit 0: none | 0 | exit 0: none | exit 1: CS0649x1, IDE0005x1, IDE0007x1, IDE0008x1, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| webapi | 0 | exit 1: IDE0008x4, IDE0040x1, IDE0055x1 | 0 | exit 1: IDE0008x4, IDE0040x1 | exit 1: IDE0005x1, IDE0007x1, IDE0008x5, IDE0011x1, IDE0040x2, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| webapi-ctl | 0 | exit 1: IDE0008x2 | 0 | exit 1: IDE0008x2 | exit 1: IDE0005x1, IDE0007x1, IDE0008x3, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| winforms | 0 | exit 1: IDE0040x2, IDE0055x1 | 0 | exit 1: IDE0040x2 | exit 1: IDE0005x1, IDE0007x1, IDE0008x1, IDE0011x1, IDE0040x3, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| worker | 0 | exit 1: IDE0008x2 | 0 | exit 1: IDE0008x2 | exit 1: IDE0005x1, IDE0007x1, IDE0008x3, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| wpf | 0 | exit 1: IDE0005x3, IDE0055x7 | 0 | exit 0: none | exit 1: IDE0005x1, IDE0007x1, IDE0008x1, IDE0011x1, IDE0040x1, IDE0055x1, IDE0161x1, IDE1006x6 | none | exit 1; missing none; CS none |
| xunit | 0 | exit 1: IDE1006x1 | - | - | - | - | - |

## blazor

### phase a (exit 1), 1 SARIF logs
- IDE0008 error Shop/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error Shop/Program.cs:9 Use explicit type instead of 'var'
  - dump Shop.-1256334997.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/blazor/standards/dotnet/standards.globalconfig; editorconfig=/blazor/src/Shop/obj/Debug/net10.0/Shop.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/blazor/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/blazor/.globalconfig; globalconfig=/blazor/src/.globalconfig; globalconfig=/blazor/src/Shop/.globalconfig
### phase b (exit 1), 1 SARIF logs
- IDE0008 error Shop/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error Shop/Program.cs:9 Use explicit type instead of 'var'
  - dump Shop.-1256334997.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/blazor/standards/dotnet/standards.globalconfig; editorconfig=/blazor/src/Shop/obj/Debug/net10.0/Shop.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/blazor/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/blazor/.globalconfig; globalconfig=/blazor/src/.globalconfig; globalconfig=/blazor/src/Shop/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 warning Shop/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error Shop/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error Shop/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error Shop/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error Shop/Program.cs:9 Use explicit type instead of 'var'
- IDE0008 error Shop/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error Shop/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note Shop/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error Shop/Violations.cs:6 Accessibility modifiers required
- IDE0055 error Shop/Violations.cs:20 Fix formatting
- IDE0161 error Shop/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error Shop/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error Shop/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error Shop/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error Shop/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error Shop/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error Shop/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump Shop.-1256334997.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/blazor/standards/dotnet/standards.globalconfig; editorconfig=/blazor/src/Shop/obj/Debug/net10.0/Shop.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/blazor/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/blazor/.globalconfig; globalconfig=/blazor/src/.globalconfig; globalconfig=/blazor/src/Shop/.globalconfig
### refs (exit 0): Shop.-1256334997.net10.0.refs.txt -> 

## classlib

### phase a (exit 0), 1 SARIF logs
  - dump App.-1532160567.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/classlib/standards/dotnet/standards.globalconfig; editorconfig=/classlib/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/classlib/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/classlib/.globalconfig; globalconfig=/classlib/src/.globalconfig; globalconfig=/classlib/src/App/.globalconfig
### phase b (exit 0), 1 SARIF logs
  - dump App.-1532160567.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/classlib/standards/dotnet/standards.globalconfig; editorconfig=/classlib/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/classlib/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/classlib/.globalconfig; globalconfig=/classlib/src/.globalconfig; globalconfig=/classlib/src/App/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.-1532160567.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/classlib/standards/dotnet/standards.globalconfig; editorconfig=/classlib/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/classlib/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/classlib/.globalconfig; globalconfig=/classlib/src/.globalconfig; globalconfig=/classlib/src/App/.globalconfig
### refs (exit 0): App.-1532160567.net10.0.refs.txt -> 

## console

### phase a (exit 0), 1 SARIF logs
  - dump App.770067307.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/console/standards/dotnet/standards.globalconfig; editorconfig=/console/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/console/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/console/.globalconfig; globalconfig=/console/src/.globalconfig; globalconfig=/console/src/App/.globalconfig
### phase b (exit 0), 1 SARIF logs
  - dump App.770067307.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/console/standards/dotnet/standards.globalconfig; editorconfig=/console/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/console/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/console/.globalconfig; globalconfig=/console/src/.globalconfig; globalconfig=/console/src/App/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.770067307.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/console/standards/dotnet/standards.globalconfig; editorconfig=/console/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/console/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/console/.globalconfig; globalconfig=/console/src/.globalconfig; globalconfig=/console/src/App/.globalconfig
### refs (exit 0): App.770067307.net10.0.refs.txt -> 

## grpc

### phase a (exit 1), 1 SARIF logs
- CA1873 note App/Services/GreeterService.cs:9 Evaluation of this argument may be expensive and unnecessary if logging is disabled
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:8 The type name 'pb' only contains lower-cased ascii characters. Such names may become reser
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:9 The type name 'pbc' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:10 The type name 'pbr' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:11 The type name 'scg' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/GreetGrpc.cs:8 The type name 'grpc' only contains lower-cased ascii characters. Such names may become res
- IDE0008 error App/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:8 Use explicit type instead of 'var'
  - dump App.-1578086520.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/grpc/standards/dotnet/standards.globalconfig; editorconfig=/grpc/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/grpc/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/grpc/.globalconfig; globalconfig=/grpc/src/.globalconfig; globalconfig=/grpc/src/App/.globalconfig; globalconfig=/grpc/src/App/Services/.globalconfig
### phase b (exit 1), 1 SARIF logs
- CA1873 note App/Services/GreeterService.cs:9 Evaluation of this argument may be expensive and unnecessary if logging is disabled
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:8 The type name 'pb' only contains lower-cased ascii characters. Such names may become reser
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:9 The type name 'pbc' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:10 The type name 'pbr' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:11 The type name 'scg' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/GreetGrpc.cs:8 The type name 'grpc' only contains lower-cased ascii characters. Such names may become res
- IDE0008 error App/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:8 Use explicit type instead of 'var'
  - dump App.-1578086520.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/grpc/standards/dotnet/standards.globalconfig; editorconfig=/grpc/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/grpc/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/grpc/.globalconfig; globalconfig=/grpc/src/.globalconfig; globalconfig=/grpc/src/App/.globalconfig; globalconfig=/grpc/src/App/Services/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CA1873 note App/Services/GreeterService.cs:9 Evaluation of this argument may be expensive and unnecessary if logging is disabled
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:8 The type name 'pb' only contains lower-cased ascii characters. Such names may become reser
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:9 The type name 'pbc' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:10 The type name 'pbr' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/Greet.cs:11 The type name 'scg' only contains lower-cased ascii characters. Such names may become rese
- CS8981 warningS App/obj/Debug/net10.0/Protos/GreetGrpc.cs:8 The type name 'grpc' only contains lower-cased ascii characters. Such names may become res
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:8 Use explicit type instead of 'var'
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.-1578086520.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/grpc/standards/dotnet/standards.globalconfig; editorconfig=/grpc/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/grpc/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/grpc/.globalconfig; globalconfig=/grpc/src/.globalconfig; globalconfig=/grpc/src/App/.globalconfig; globalconfig=/grpc/src/App/Services/.globalconfig
### refs (exit 0): App.-1578086520.net10.0.refs.txt -> 

## libconsumer

### phase c (exit 1), 1 SARIF logs
- CS0649 warning Lib/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error Lib/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error Lib/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error Lib/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error Lib/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note Lib/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error Lib/Violations.cs:6 Accessibility modifiers required
- IDE0055 error Lib/Violations.cs:20 Fix formatting
- IDE0161 error Lib/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error Lib/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error Lib/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error Lib/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error Lib/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error Lib/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error Lib/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump Lib.524507612.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/libconsumer/standards/dotnet/standards.globalconfig; editorconfig=/libconsumer/src/Lib/obj/Debug/net10.0/Lib.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/libconsumer/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/libconsumer/.globalconfig; globalconfig=/libconsumer/src/.globalconfig; globalconfig=/libconsumer/src/Lib/.globalconfig
### refs (exit 0): App.-745210814.net10.0.refs.txt -> ref=/libconsumer/src/Lib/Lib.csproj; Lib.524507612.net10.0.refs.txt -> 

## mstest

### phase a (exit 1), 2 SARIF logs
- CA1822 note Lib/AsyncTest.cs:5 Member 'Adds' does not access instance data and can be marked as static
- CA1822 note Tests/AsyncTest.cs:5 Member 'Adds' does not access instance data and can be marked as static
- IDE1006 error Lib/AsyncTest.cs:5 Naming rule violation: Missing suffix: 'Async'
  - dump Lib.963449372.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/mstest/standards/dotnet/standards.globalconfig; editorconfig=/mstest/src/Lib/obj/Debug/net10.0/Lib.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/mstest/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/mstest/.globalconfig; globalconfig=/mstest/src/.globalconfig; globalconfig=/mstest/src/Lib/.globalconfig
  - dump Tests.1929245354.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/mstest/standards/dotnet/standards.globalconfig; editorconfig=/mstest/standards/dotnet/standards.tests.globalconfig; editorconfig=/root/.nuget/packages/mstest.analyzers/4.0.2/globalconfigs/mstest-default.globalconfig; editorconfig=/mstest/src/Tests/obj/Debug/net10.0/Tests.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/mstest/standards/dotnet/standards.globalconfig; globalconfig=/mstest/standards/dotnet/standards.tests.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/mstest/.globalconfig; globalconfig=/mstest/src/.globalconfig; globalconfig=/mstest/src/Tests/.globalconfig

## multitarget

### phase b (exit 0), 3 SARIF logs
  - dump Extra.675714443.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/multitarget/standards/dotnet/standards.globalconfig; editorconfig=/multitarget/src/Extra/obj/Debug/net10.0/Extra.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/multitarget/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/multitarget/.globalconfig; globalconfig=/multitarget/src/.globalconfig; globalconfig=/multitarget/src/Extra/.globalconfig
  - dump Lib.761370895.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/multitarget/standards/dotnet/standards.globalconfig; editorconfig=/multitarget/src/Lib/obj/Debug/net10.0/Lib.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/multitarget/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/multitarget/.globalconfig; globalconfig=/multitarget/src/.globalconfig; globalconfig=/multitarget/src/Lib/.globalconfig
  - dump Lib.761370895.net8.0.dump.txt: tfm=net8.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/multitarget/standards/dotnet/standards.globalconfig; editorconfig=/multitarget/src/Lib/obj/Debug/net8.0/Lib.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/multitarget/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/multitarget/.globalconfig; globalconfig=/multitarget/src/.globalconfig; globalconfig=/multitarget/src/Lib/.globalconfig
### phase c (exit 1), 3 SARIF logs
- CS0649 warning Lib/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error Lib/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error Lib/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error Lib/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error Lib/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note Lib/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error Lib/Violations.cs:6 Accessibility modifiers required
- IDE0055 error Lib/Violations.cs:20 Fix formatting
- IDE0161 error Lib/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error Lib/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error Lib/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error Lib/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error Lib/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error Lib/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error Lib/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump Extra.675714443.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/multitarget/standards/dotnet/standards.globalconfig; editorconfig=/multitarget/src/Extra/obj/Debug/net10.0/Extra.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/multitarget/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/multitarget/.globalconfig; globalconfig=/multitarget/src/.globalconfig; globalconfig=/multitarget/src/Extra/.globalconfig
  - dump Lib.761370895.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/multitarget/standards/dotnet/standards.globalconfig; editorconfig=/multitarget/src/Lib/obj/Debug/net10.0/Lib.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/multitarget/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/multitarget/.globalconfig; globalconfig=/multitarget/src/.globalconfig; globalconfig=/multitarget/src/Lib/.globalconfig
  - dump Lib.761370895.net8.0.dump.txt: tfm=net8.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/multitarget/standards/dotnet/standards.globalconfig; editorconfig=/multitarget/src/Lib/obj/Debug/net8.0/Lib.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/multitarget/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/multitarget/.globalconfig; globalconfig=/multitarget/src/.globalconfig; globalconfig=/multitarget/src/Lib/.globalconfig
### refs (exit 0): Extra.675714443.net10.0.refs.txt -> ; Lib.761370895.net10.0.refs.txt -> ref=/multitarget/src/Extra/Extra.csproj; Lib.761370895.net8.0.refs.txt -> 

## mvc

### phase a (exit 1), 1 SARIF logs
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Views/Shared/_Layout_cshtml.g.cs:55 The field 'Views_Shared__Layout.__tagHelperStringValueBuffer' is never used
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Views/Shared/_ValidationScriptsPartial_cshtml.g.cs:43 The field 'Views_Shared__ValidationScriptsPartial.__tagHelperStringValueBuffer' is never u
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
  - dump App.-580941152.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/mvc/standards/dotnet/standards.globalconfig; editorconfig=/mvc/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/mvc/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/mvc/.globalconfig; globalconfig=/mvc/src/.globalconfig; globalconfig=/mvc/src/App/.globalconfig; globalconfig=/mvc/src/App/Controllers/.globalconfig; globalconfig=/mvc/src/App/Models/.globalconfig
### phase b (exit 1), 1 SARIF logs
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Views/Shared/_Layout_cshtml.g.cs:55 The field 'Views_Shared__Layout.__tagHelperStringValueBuffer' is never used
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Views/Shared/_ValidationScriptsPartial_cshtml.g.cs:43 The field 'Views_Shared__ValidationScriptsPartial.__tagHelperStringValueBuffer' is never u
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
  - dump App.-580941152.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/mvc/standards/dotnet/standards.globalconfig; editorconfig=/mvc/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/mvc/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/mvc/.globalconfig; globalconfig=/mvc/src/.globalconfig; globalconfig=/mvc/src/App/.globalconfig; globalconfig=/mvc/src/App/Controllers/.globalconfig; globalconfig=/mvc/src/App/Models/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Views/Shared/_Layout_cshtml.g.cs:55 The field 'Views_Shared__Layout.__tagHelperStringValueBuffer' is never used
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Views/Shared/_ValidationScriptsPartial_cshtml.g.cs:43 The field 'Views_Shared__ValidationScriptsPartial.__tagHelperStringValueBuffer' is never u
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.-580941152.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/mvc/standards/dotnet/standards.globalconfig; editorconfig=/mvc/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/mvc/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/mvc/.globalconfig; globalconfig=/mvc/src/.globalconfig; globalconfig=/mvc/src/App/.globalconfig; globalconfig=/mvc/src/App/Controllers/.globalconfig; globalconfig=/mvc/src/App/Models/.globalconfig
### refs (exit 0): App.-580941152.net10.0.refs.txt -> 

## nunit

### phase a (exit 1), 2 SARIF logs
- CA1822 note Lib/AsyncTest.cs:5 Member 'Adds' does not access instance data and can be marked as static
- CA1822 note Tests/AsyncTest.cs:5 Member 'Adds' does not access instance data and can be marked as static
- IDE1006 error Lib/AsyncTest.cs:5 Naming rule violation: Missing suffix: 'Async'
  - dump Lib.2117746409.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/nunit/standards/dotnet/standards.globalconfig; editorconfig=/nunit/src/Lib/obj/Debug/net10.0/Lib.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/nunit/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/nunit/.globalconfig; globalconfig=/nunit/src/.globalconfig; globalconfig=/nunit/src/Lib/.globalconfig
  - dump Tests.-313000423.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/nunit/standards/dotnet/standards.globalconfig; editorconfig=/nunit/standards/dotnet/standards.tests.globalconfig; editorconfig=/nunit/src/Tests/obj/Debug/net10.0/Tests.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/nunit/standards/dotnet/standards.globalconfig; globalconfig=/nunit/standards/dotnet/standards.tests.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/nunit/.globalconfig; globalconfig=/nunit/src/.globalconfig; globalconfig=/nunit/src/Tests/.globalconfig

## razor

### phase a (exit 1), 1 SARIF logs
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Pages/Shared/_Layout_cshtml.g.cs:48 The field 'Pages_Shared__Layout.__tagHelperStringValueBuffer' is never used
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Pages/Shared/_ValidationScriptsPartial_cshtml.g.cs:37 The field 'Pages_Shared__ValidationScriptsPartial.__tagHelperStringValueBuffer' is never u
- IDE0005 error App/Pages/Index.cshtml.cs:1 Using directive is unnecessary.
- IDE0005 error App/Pages/Privacy.cshtml.cs:1 Using directive is unnecessary.
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
  - dump App.-795437888.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/razor/standards/dotnet/standards.globalconfig; editorconfig=/razor/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/razor/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/razor/.globalconfig; globalconfig=/razor/src/.globalconfig; globalconfig=/razor/src/App/.globalconfig; globalconfig=/razor/src/App/Pages/.globalconfig
### phase b (exit 1), 1 SARIF logs
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Pages/Shared/_Layout_cshtml.g.cs:48 The field 'Pages_Shared__Layout.__tagHelperStringValueBuffer' is never used
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Pages/Shared/_ValidationScriptsPartial_cshtml.g.cs:37 The field 'Pages_Shared__ValidationScriptsPartial.__tagHelperStringValueBuffer' is never u
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
  - dump App.-795437888.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/razor/standards/dotnet/standards.globalconfig; editorconfig=/razor/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/razor/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/razor/.globalconfig; globalconfig=/razor/src/.globalconfig; globalconfig=/razor/src/App/.globalconfig; globalconfig=/razor/src/App/Pages/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Pages/Shared/_Layout_cshtml.g.cs:48 The field 'Pages_Shared__Layout.__tagHelperStringValueBuffer' is never used
- CS0169 warningS App/obj/Debug/net10.0/Microsoft.CodeAnalysis.Razor.Compiler/Microsoft.NET.Sdk.Razor.SourceGenerators.RazorSourceGenerator/Pages/Shared/_ValidationScriptsPartial_cshtml.g.cs:37 The field 'Pages_Shared__ValidationScriptsPartial.__tagHelperStringValueBuffer' is never u
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.-795437888.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/razor/standards/dotnet/standards.globalconfig; editorconfig=/razor/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/razor/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/razor/.globalconfig; globalconfig=/razor/src/.globalconfig; globalconfig=/razor/src/App/.globalconfig; globalconfig=/razor/src/App/Pages/.globalconfig
### refs (exit 0): App.-795437888.net10.0.refs.txt -> 

## rootproj

### phase b (exit 0), 1 SARIF logs
  - dump Root.-347786262.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/rootproj/standards/dotnet/standards.globalconfig; editorconfig=/rootproj/obj/Debug/net10.0/Root.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/rootproj/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/rootproj/.globalconfig

## twae

### phase a (exit 0), 1 SARIF logs
  - dump App.1560994564.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=true; editorconfig=/twae/standards/dotnet/standards.globalconfig; editorconfig=/twae/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/twae/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/twae/.globalconfig; globalconfig=/twae/src/.globalconfig; globalconfig=/twae/src/App/.globalconfig
### phase b (exit 0), 1 SARIF logs
  - dump App.1560994564.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=true; editorconfig=/twae/standards/dotnet/standards.globalconfig; editorconfig=/twae/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/twae/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/twae/.globalconfig; globalconfig=/twae/src/.globalconfig; globalconfig=/twae/src/App/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 error App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.1560994564.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=true; editorconfig=/twae/standards/dotnet/standards.globalconfig; editorconfig=/twae/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/twae/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/twae/.globalconfig; globalconfig=/twae/src/.globalconfig; globalconfig=/twae/src/App/.globalconfig
### refs (exit 0): App.1560994564.net10.0.refs.txt -> 
### non-IDE build errors
```
/twae/src/App/Violations.cs(8,21): error CS0649: Field 'Violations.count' is never assigned to, and will always have its default value 0 [/twae/src/App/App.csproj]
```

## webapi

### phase a (exit 1), 1 SARIF logs
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:7 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:17 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:24 Use explicit type instead of 'var'
- IDE0040 error App/Program.cs:38 Accessibility modifiers required
- IDE0055 error App/Program.cs:24 Fix formatting
  - dump App.-1371913676.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/webapi/standards/dotnet/standards.globalconfig; editorconfig=/webapi/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/webapi/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/webapi/.globalconfig; globalconfig=/webapi/src/.globalconfig; globalconfig=/webapi/src/App/.globalconfig
### phase b (exit 1), 1 SARIF logs
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:7 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:17 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:24 Use explicit type instead of 'var'
- IDE0040 error App/Program.cs:38 Accessibility modifiers required
  - dump App.-1371913676.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/webapi/standards/dotnet/standards.globalconfig; editorconfig=/webapi/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/webapi/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/webapi/.globalconfig; globalconfig=/webapi/src/.globalconfig; globalconfig=/webapi/src/App/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:7 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:17 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:24 Use explicit type instead of 'var'
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Program.cs:38 Accessibility modifiers required
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.-1371913676.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/webapi/standards/dotnet/standards.globalconfig; editorconfig=/webapi/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/webapi/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/webapi/.globalconfig; globalconfig=/webapi/src/.globalconfig; globalconfig=/webapi/src/App/.globalconfig
### refs (exit 0): App.-1371913676.net10.0.refs.txt -> 

## webapi-ctl

### phase a (exit 1), 1 SARIF logs
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:9 Use explicit type instead of 'var'
  - dump App.1487395778.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/webapi-ctl/standards/dotnet/standards.globalconfig; editorconfig=/webapi-ctl/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/webapi-ctl/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/webapi-ctl/.globalconfig; globalconfig=/webapi-ctl/src/.globalconfig; globalconfig=/webapi-ctl/src/App/.globalconfig; globalconfig=/webapi-ctl/src/App/Controllers/.globalconfig
### phase b (exit 1), 1 SARIF logs
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:9 Use explicit type instead of 'var'
  - dump App.1487395778.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/webapi-ctl/standards/dotnet/standards.globalconfig; editorconfig=/webapi-ctl/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/webapi-ctl/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/webapi-ctl/.globalconfig; globalconfig=/webapi-ctl/src/.globalconfig; globalconfig=/webapi-ctl/src/App/.globalconfig; globalconfig=/webapi-ctl/src/App/Controllers/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Program.cs:1 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:9 Use explicit type instead of 'var'
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.1487395778.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/webapi-ctl/standards/dotnet/standards.globalconfig; editorconfig=/webapi-ctl/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/webapi-ctl/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/webapi-ctl/.globalconfig; globalconfig=/webapi-ctl/src/.globalconfig; globalconfig=/webapi-ctl/src/App/.globalconfig; globalconfig=/webapi-ctl/src/App/Controllers/.globalconfig
### refs (exit 0): App.1487395778.net10.0.refs.txt -> 

## winforms

### phase a (exit 1), 1 SARIF logs
- IDE0040 error App/Program.cs:3 Accessibility modifiers required
- IDE0040 error App/Program.cs:9 Accessibility modifiers required
- IDE0055 error App/Program.cs:15 Fix formatting
  - dump App.1662730510.net10.0-windows.dump.txt: tfm=net10.0-windows; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/winforms/standards/dotnet/standards.globalconfig; editorconfig=/winforms/src/App/obj/Debug/net10.0-windows/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/winforms/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/winforms/.globalconfig; globalconfig=/winforms/src/.globalconfig; globalconfig=/winforms/src/App/.globalconfig
### phase b (exit 1), 1 SARIF logs
- IDE0040 error App/Program.cs:3 Accessibility modifiers required
- IDE0040 error App/Program.cs:9 Accessibility modifiers required
  - dump App.1662730510.net10.0-windows.dump.txt: tfm=net10.0-windows; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/winforms/standards/dotnet/standards.globalconfig; editorconfig=/winforms/src/App/obj/Debug/net10.0-windows/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/winforms/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/winforms/.globalconfig; globalconfig=/winforms/src/.globalconfig; globalconfig=/winforms/src/App/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Program.cs:3 Accessibility modifiers required
- IDE0040 error App/Program.cs:9 Accessibility modifiers required
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.1662730510.net10.0-windows.dump.txt: tfm=net10.0-windows; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/winforms/standards/dotnet/standards.globalconfig; editorconfig=/winforms/src/App/obj/Debug/net10.0-windows/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/winforms/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/winforms/.globalconfig; globalconfig=/winforms/src/.globalconfig; globalconfig=/winforms/src/App/.globalconfig
### refs (exit 0): App.1662730510.net10.0-windows.refs.txt -> 

## worker

### phase a (exit 1), 1 SARIF logs
- IDE0008 error App/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
  - dump App.168411466.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/worker/standards/dotnet/standards.globalconfig; editorconfig=/worker/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/worker/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/worker/.globalconfig; globalconfig=/worker/src/.globalconfig; globalconfig=/worker/src/App/.globalconfig
### phase b (exit 1), 1 SARIF logs
- IDE0008 error App/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
  - dump App.168411466.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/worker/standards/dotnet/standards.globalconfig; editorconfig=/worker/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/worker/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/worker/.globalconfig; globalconfig=/worker/src/.globalconfig; globalconfig=/worker/src/App/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 warning App/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error App/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error App/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error App/Program.cs:3 Use explicit type instead of 'var'
- IDE0008 error App/Program.cs:6 Use explicit type instead of 'var'
- IDE0008 error App/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error App/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note App/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error App/Violations.cs:6 Accessibility modifiers required
- IDE0055 error App/Violations.cs:20 Fix formatting
- IDE0161 error App/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error App/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error App/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error App/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error App/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error App/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error App/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump App.168411466.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/worker/standards/dotnet/standards.globalconfig; editorconfig=/worker/src/App/obj/Debug/net10.0/App.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/worker/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/worker/.globalconfig; globalconfig=/worker/src/.globalconfig; globalconfig=/worker/src/App/.globalconfig
### refs (exit 0): App.168411466.net10.0.refs.txt -> 

## wpf

### phase a (exit 1), 1 SARIF logs
- IDE0005 error Shop/App.xaml.cs:1 Using directive is unnecessary.
- IDE0005 error Shop/MainWindow.xaml.cs:1 Using directive is unnecessary.
- IDE0005 error Shop/MainWindow.xaml.cs:3 Using directive is unnecessary.
- IDE0055 error Shop/AssemblyInfo.cs:3 Fix formatting
- IDE0055 error Shop/AssemblyInfo.cs:4 Fix formatting
- IDE0055 error Shop/AssemblyInfo.cs:5 Fix formatting
- IDE0055 error Shop/AssemblyInfo.cs:6 Fix formatting
- IDE0055 error Shop/AssemblyInfo.cs:7 Fix formatting
- IDE0055 error Shop/AssemblyInfo.cs:8 Fix formatting
- IDE0055 error Shop/AssemblyInfo.cs:9 Fix formatting
  - dump Shop_wfyww0lk_wpftmp.1962932039.net10.0-windows.dump.txt: tfm=net10.0-windows; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/wpf/standards/dotnet/standards.globalconfig; editorconfig=/wpf/src/Shop/obj/Debug/net10.0-windows/net10.0-windows/Shop_wfyww0lk_wpftmp.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/wpf/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/wpf/.globalconfig; globalconfig=/wpf/src/.globalconfig; globalconfig=/wpf/src/Shop/.globalconfig; globalconfig=/wpf/src/Shop/obj/.globalconfig; globalconfig=/wpf/src/Shop/obj/Debug/.globalconfig; globalconfig=/wpf/src/Shop/obj/Debug/net10.0-windows/.globalconfig
### phase b (exit 0), 2 SARIF logs
  - dump Shop.-1906247591.net10.0-windows.dump.txt: tfm=net10.0-windows; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/wpf/standards/dotnet/standards.globalconfig; editorconfig=/wpf/src/Shop/obj/Debug/net10.0-windows/Shop.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/wpf/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/wpf/.globalconfig; globalconfig=/wpf/src/.globalconfig; globalconfig=/wpf/src/Shop/.globalconfig
  - dump Shop_lwdw3vuq_wpftmp.1193970030.net10.0-windows.dump.txt: tfm=net10.0-windows; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/wpf/standards/dotnet/standards.globalconfig; editorconfig=/wpf/src/Shop/obj/Debug/net10.0-windows/net10.0-windows/Shop_lwdw3vuq_wpftmp.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/wpf/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/wpf/.globalconfig; globalconfig=/wpf/src/.globalconfig; globalconfig=/wpf/src/Shop/.globalconfig; globalconfig=/wpf/src/Shop/obj/.globalconfig; globalconfig=/wpf/src/Shop/obj/Debug/.globalconfig; globalconfig=/wpf/src/Shop/obj/Debug/net10.0-windows/.globalconfig
### phase c (exit 1), 1 SARIF logs
- CS0649 warning Shop/Violations.cs:8 Field 'Violations.count' is never assigned to, and will always have its default value 0
- IDE0005 error Shop/Violations.cs:2 Using directive is unnecessary.
- IDE0007 error Shop/Violations.cs:18 use 'var' instead of explicit type
- IDE0008 error Shop/Violations.cs:17 Use explicit type instead of 'var'
- IDE0011 error Shop/Violations.cs:15 Add braces to 'if' statement.
- IDE0028 note Shop/Violations.cs:18 Collection initialization can be simplified
- IDE0040 error Shop/Violations.cs:6 Accessibility modifiers required
- IDE0055 error Shop/Violations.cs:20 Fix formatting
- IDE0161 error Shop/Violations.cs:4 Convert to file-scoped namespace
- IDE1006 error Shop/Violations.cs:8 Naming rule violation: Missing prefix: '_'
- IDE1006 error Shop/Violations.cs:9 Naming rule violation: Prefix '_' is not expected
- IDE1006 error Shop/Violations.cs:11 Naming rule violation: These words must begin with upper case characters: maxItems
- IDE1006 error Shop/Violations.cs:13 Naming rule violation: These words must begin with upper case characters: counter
- IDE1006 error Shop/Violations.cs:23 Naming rule violation: Missing suffix: 'Async'
- IDE1006 error Shop/Violations.cs:30 Naming rule violation: Missing prefix: 'I'
  - dump Shop_dpcptxpx_wpftmp.-943077182.net10.0-windows.dump.txt: tfm=net10.0-windows; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/wpf/standards/dotnet/standards.globalconfig; editorconfig=/wpf/src/Shop/obj/Debug/net10.0-windows/net10.0-windows/Shop_dpcptxpx_wpftmp.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/wpf/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/wpf/.globalconfig; globalconfig=/wpf/src/.globalconfig; globalconfig=/wpf/src/Shop/.globalconfig; globalconfig=/wpf/src/Shop/obj/.globalconfig; globalconfig=/wpf/src/Shop/obj/Debug/.globalconfig; globalconfig=/wpf/src/Shop/obj/Debug/net10.0-windows/.globalconfig
### refs (exit 0): Shop.-1906247591.net10.0-windows.refs.txt -> 

## xunit

### phase a (exit 1), 2 SARIF logs
- CA1822 note Lib/AsyncTest.cs:5 Member 'Adds' does not access instance data and can be marked as static
- CA1822 note Tests/AsyncTest.cs:5 Member 'Adds' does not access instance data and can be marked as static
- IDE1006 error Lib/AsyncTest.cs:5 Naming rule violation: Missing suffix: 'Async'
  - dump Lib.-1236006044.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/xunit/standards/dotnet/standards.globalconfig; editorconfig=/xunit/src/Lib/obj/Debug/net10.0/Lib.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/xunit/standards/dotnet/standards.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/xunit/.globalconfig; globalconfig=/xunit/src/.globalconfig; globalconfig=/xunit/src/Lib/.globalconfig
  - dump Tests.922721242.net10.0.dump.txt: tfm=net10.0; StandardsVersion=1.0.0; EnforceCodeStyleInBuild=true; GenerateDocumentationFile=true; TreatWarningsAsErrors=false; editorconfig=/xunit/standards/dotnet/standards.globalconfig; editorconfig=/xunit/standards/dotnet/standards.tests.globalconfig; editorconfig=/xunit/src/Tests/obj/Debug/net10.0/Tests.GeneratedMSBuildEditorConfig.editorconfig; globalconfig=/xunit/standards/dotnet/standards.globalconfig; globalconfig=/xunit/standards/dotnet/standards.tests.globalconfig; globalconfig=/.globalconfig; globalconfig=/work/.globalconfig; globalconfig=/.globalconfig; globalconfig=/xunit/.globalconfig; globalconfig=/xunit/src/.globalconfig; globalconfig=/xunit/src/Tests/.globalconfig
