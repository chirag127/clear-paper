# >>> clear-paper >>>
# Clear Paper 0.1.1 colours for PSReadLine and $PSStyle. Generated from tokens/tokens.json by npm run build. Do not edit.
# Every colour reaches 7:1 or better on the Clear Paper canvas.
# Only options this PSReadLine and PowerShell version support are set.
if (Get-Module -ListAvailable -Name PSReadLine) {
    $cpSupported = (Get-PSReadLineOption).PSObject.Properties.Name
    $cpColors = @{
        Default = "$([char]27)[38;2;26;23;19m"
        Command = "$([char]27)[38;2;10;60;140m"
        Parameter = "$([char]27)[38;2;0;77;97m"
        String = "$([char]27)[38;2;9;82;37m"
        Comment = "$([char]27)[38;2;89;67;0m"
        Keyword = "$([char]27)[38;2;107;26;99m"
        Number = "$([char]27)[38;2;137;25;25m"
        Variable = "$([char]27)[38;2;26;23;19m"
        Operator = "$([char]27)[38;2;61;55;47m"
        Type = "$([char]27)[38;2;0;77;97m"
        Member = "$([char]27)[38;2;26;23;19m"
        Error = "$([char]27)[38;2;147;27;27m"
        Emphasis = "$([char]27)[38;2;10;60;140m"
        ContinuationPrompt = "$([char]27)[38;2;61;55;47m"
        InlinePrediction = "$([char]27)[38;2;61;55;47m"
        ListPrediction = "$([char]27)[38;2;61;55;47m"
        ListPredictionSelected = "$([char]27)[48;2;245;224;140;38;2;26;23;19m"
        ListPredictionTooltip = "$([char]27)[38;2;61;55;47m"
        Selection = "$([char]27)[48;2;245;224;140;38;2;26;23;19m"
    }
    foreach ($cpKey in @($cpColors.Keys)) {
        $cpProp = if ($cpKey -eq 'Default') { 'DefaultTokenColor' } else { "$($cpKey)Color" }
        if ($cpSupported -notcontains $cpProp) { $cpColors.Remove($cpKey) }
    }
    if ((Get-Command Set-PSReadLineOption).Parameters.ContainsKey('Colors')) { Set-PSReadLineOption -Colors $cpColors }
    Remove-Variable cpSupported, cpColors, cpKey, cpProp -ErrorAction SilentlyContinue
}
if ($PSVersionTable.PSVersion.Major -ge 7 -and $null -ne $PSStyle) {
    $cpStyle = [ordered]@{
        'Formatting.FormatAccent' = "$([char]27)[38;2;10;60;140m"
        'Formatting.TableHeader' = "$([char]27)[38;2;10;60;140m"
        'Formatting.ErrorAccent' = "$([char]27)[38;2;147;27;27m"
        'Formatting.Error' = "$([char]27)[38;2;147;27;27m"
        'Formatting.Warning' = "$([char]27)[38;2;118;60;0m"
        'Formatting.Verbose' = "$([char]27)[38;2;61;55;47m"
        'Formatting.Debug' = "$([char]27)[38;2;61;55;47m"
        'Formatting.CustomTableHeaderLabel' = "$([char]27)[38;2;61;55;47m"
        'Formatting.FeedbackName' = "$([char]27)[38;2;10;60;140m"
        'Formatting.FeedbackText' = "$([char]27)[38;2;26;23;19m"
        'Formatting.FeedbackAction' = "$([char]27)[38;2;10;87;39m"
        'Progress.Style' = "$([char]27)[38;2;10;60;140m"
        'FileInfo.Directory' = "$([char]27)[38;2;10;60;140m"
        'FileInfo.SymbolicLink' = "$([char]27)[38;2;0;77;97m"
        'FileInfo.Executable' = "$([char]27)[38;2;10;87;39m"
    }
    foreach ($cpPath in $cpStyle.Keys) {
        $cpGroup, $cpName = $cpPath.Split('.', 2)
        $cpTarget = $PSStyle.$cpGroup
        if ($null -ne $cpTarget -and $cpTarget.PSObject.Properties.Name -contains $cpName) { $cpTarget.$cpName = $cpStyle[$cpPath] }
    }
    Remove-Variable cpStyle, cpPath, cpGroup, cpName, cpTarget -ErrorAction SilentlyContinue
}
# <<< clear-paper <<<
