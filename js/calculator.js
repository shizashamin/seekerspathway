jQuery(document).ready(function($){'use strict';initCalculator();function initCalculator(){$('#add-member-btn').on('click',function(e){e.preventDefault();addFamilyMember()});$('#calculate-btn').on('click',function(e){e.preventDefault();calculateInheritance()});$(document).on('click','#download-results',function(){downloadResults()});$(document).on('click','.remove-member',function(){const index=$(this).data('index');removeFamilyMember(index)});$('#reset-btn').on('click',function(e){e.preventDefault();resetForm()})}
function addFamilyMember(){const name=$('#member-name').val().trim();const relationship=$('#member-relationship').val();if(!name||!relationship){showError('Please enter both name and relationship for the family member.');return}
const relationshipData=getRelationshipData(relationship);if(!relationshipData){showError('Invalid relationship selected.');return}
const memberIndex=$('.iicf-family-member').length;const memberHtml=createFamilyMemberHtml(name,relationshipData,memberIndex);$('#family-members-list').append(memberHtml);$('#member-name').val('');$('#member-relationship').val('');showSuccess('Family member added successfully.')}
function createFamilyMemberHtml(name,relationshipData,index){return `
            <div class="iicf-family-member" data-index="${index}">
                <div class="iicf-member-header">
                    <div class="iicf-member-info">
                        <h4>${escapeHtml(name)}</h4>
                        <p>${relationshipData.label}</p>
                    </div>
                    <button type="button" class="iicf-button iicf-button-danger remove-member" data-index="${index}">
                        Remove
                    </button>
                </div>
                <input type="hidden" name="family_members[${index}][name]" value="${escapeHtml(name)}">
                <input type="hidden" name="family_members[${index}][type]" value="${relationshipData.type}">
                <input type="hidden" name="family_members[${index}][subtype]" value="${relationshipData.subtype}">
            </div>
        `}
function removeFamilyMember(index){$(`.iicf-family-member[data-index="${index}"]`).remove();showSuccess('Family member removed.')}
function getRelationshipData(value){const relationships={husband:{label:'Husband',type:'spouse',subtype:'husband'},wife:{label:'Wife',type:'spouse',subtype:'wife'},son:{label:'Son',type:'child',subtype:'son'},daughter:{label:'Daughter',type:'child',subtype:'daughter'},father:{label:'Father',type:'parent',subtype:'father'},mother:{label:'Mother',type:'parent',subtype:'mother'},brother:{label:'Brother',type:'sibling',subtype:'brother'},sister:{label:'Sister',type:'sibling',subtype:'sister'}};return relationships[value]||null}
function calculateInheritance(){const deceasedName=$('#deceased-name').val().trim();const deceasedGender=$('input[name="deceased-gender"]:checked').val();const totalAssets=parseFloat($('#total-assets').val())||0;const totalDebts=parseFloat($('#total-debts').val())||0;const funeralExpenses=parseFloat($('#funeral-expenses').val())||0;if(!deceasedName){showError('Please enter the deceased person\'s name.');return}
if(!deceasedGender){showError('Please select the deceased person\'s gender.');return}
if(totalAssets<=0){showError('Please enter a valid total assets amount.');return}
const familyMembers=collectFamilyMembers();if(familyMembers.length===0){showError('Please add at least one family member.');return}
const formData={action:'calculate_inheritance_final',nonce:iicf_ajax.nonce,deceased_name:deceasedName,deceased_gender:deceasedGender,total_assets:totalAssets,total_debts:totalDebts,funeral_expenses:funeralExpenses,family_members:JSON.stringify(familyMembers)};const calculateBtn=$('#calculate-btn');const originalText=calculateBtn.text();calculateBtn.text('Calculating...').prop('disabled',!0);$.post(iicf_ajax.ajax_url,formData).done(function(response){if(response.success){displayResults(response.data);showSuccess('Inheritance calculated successfully according to Islamic law!')}else{showError(response.data||'Calculation failed. Please try again.')}}).fail(function(){showError('Server error. Please try again.')}).always(function(){calculateBtn.text(originalText).prop('disabled',!1)})}
function collectFamilyMembers(){const members=[];$('.iicf-family-member').each(function(){const name=$(this).find('input[name*="[name]"]').val();const type=$(this).find('input[name*="[type]"]').val();const subtype=$(this).find('input[name*="[subtype]"]').val();if(name&&type&&subtype){members.push({name:name,type:type,subtype:subtype})}});return members}
function displayResults(data){const container=$('#results-container');const netEstate=data.netEstate;const totalDistributed=data.totalDistributed;const results=data.results;let html=`
            <div class="iicf-card">
                <div class="iicf-card-header">
                    <h3 class="iicf-card-title">Calculation Summary</h3>
                </div>
                <div class="iicf-card-content">
                    <div class="iicf-space-y-2">
                        <div class="iicf-flex iicf-justify-between iicf-items-center iicf-p-2 iicf-bg-green-50 iicf-rounded-lg">
                            <span class="iicf-font-semibold iicf-text-green-800">Net Estate:</span>
                            <span class="iicf-text-xl iicf-font-bold iicf-text-green-800">₨ ${netEstate.toLocaleString()}</span>
                        </div>
                        <div class="iicf-flex iicf-justify-between iicf-items-center iicf-p-2 iicf-bg-gray-50 iicf-rounded-lg">
                            <span class="iicf-font-semibold iicf-text-gray-700">Total Distributed:</span>
                            <span class="iicf-text-lg iicf-font-bold iicf-text-green-800">₨ ${totalDistributed.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="iicf-card">
                <div class="iicf-card-header">
                    <h3 class="iicf-card-title">Inheritance Distribution</h3>
                </div>
                <div class="iicf-card-content">
                    <div class="iicf-space-y-3">
        `;results.forEach(result=>{html+=`
                <div class="iicf-results-item">
                    <div class="iicf-results-header">
                        <div class="iicf-results-info">
                            <h4>${escapeHtml(result.name)}</h4>
                            <p>${result.relationship}</p>
                        </div>
                        <div class="iicf-results-amount">
                            <span class="amount">₨ ${result.amount.toLocaleString()}</span>
                            <span class="share">${result.share}</span>
                        </div>
                    </div>
                    <div class="iicf-text-xs iicf-text-gray-500">
                        Reference: ${result.quranicReference}
                    </div>
                </div>
            `});html+=`
                    </div>
                    <div class="iicf-text-center iicf-mb-4" style="margin-top: 1.5rem;">
                        <button type="button" id="download-results" class="iicf-button iicf-button-secondary">
                            Download Results
                        </button>
                    </div>
                </div>
            </div>
        `;container.html(html).removeClass('iicf-hidden');window.calculationResults=data;$('html, body').animate({scrollTop:container.offset().top-50},500)}
function downloadResults(){if(!window.calculationResults){showError('No results to download.');return}
const data=window.calculationResults;const content=generateResultsText(data);const blob=new Blob([content],{type:'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='islamic-inheritance-results.txt';document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url)}
function generateResultsText(data){let content='ISLAMIC INHERITANCE CALCULATION RESULTS\n';content+='==========================================\n\n';content+=`Net Estate: ₨ ${data.netEstate.toLocaleString()}\n`;content+=`Total Distributed: ₨ ${data.totalDistributed.toLocaleString()}\n\n`;content+='DISTRIBUTION:\n';content+='=============\n';data.results.forEach(result=>{content+=`\n${result.name} (${result.relationship})\n`;content+=`Amount: ₨ ${result.amount.toLocaleString()}\n`;content+=`Share: ${result.share}\n`;content+=`Reference: ${result.quranicReference}\n`});content+=`\n\nGenerated on: ${new Date().toLocaleDateString()}\n`;content+='This calculation follows Islamic inheritance laws based on Quran and Hadith.\n';return content}
function resetForm(){$('#deceased-name').val('');$('input[name="deceased-gender"]').prop('checked',!1);$('#total-assets').val('');$('#total-debts').val('');$('#funeral-expenses').val('');$('#member-name').val('');$('#member-relationship').val('');$('#family-members-list').empty();$('#results-container').addClass('iicf-hidden');window.calculationResults=null;showSuccess('Form reset successfully.')}
function showError(message){showMessage(message,'error')}
function showSuccess(message){showMessage(message,'success')}
function showMessage(message,type){const alertClass=type==='error'?'iicf-error':'iicf-success';const alertHtml=`<div class="${alertClass}">${escapeHtml(message)}</div>`;$('.iicf-error, .iicf-success').remove();$('.iicf-container').prepend(alertHtml);setTimeout(function(){$(`.${alertClass}`).fadeOut(function(){$(this).remove()})},5000);$('html, body').animate({scrollTop:0},300)}
function escapeHtml(text){const div=document.createElement('div');div.textContent=text;return div.innerHTML}})