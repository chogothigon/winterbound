# Disposable-world fixture (0.5.0): offers real items through the normal ledger, one explicit project per step,
# 15 ticks apart (the ledger refuses offerings faster than one per 10 ticks). Run after /wbdev seedcampaign,
# then remove wb_dev and switch to Survival so the offerings count. Never part of release content.
item replace entity @p weapon.mainhand with winterbound:star_lens 20
execute as @p run winterbound contribute northern_observatory
schedule function winterbound:m5_act4_01 15t replace
